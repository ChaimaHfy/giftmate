// src/services/orderService.js
// Service layer: business logic for managing orders

const pool = require("../config/db");
const crypto = require("crypto");

// fetch user email from DB
async function getUserEmailById(userId) {
  const [rows] = await pool.execute(
    "SELECT email FROM users WHERE id = ? LIMIT 1",
    [userId]
  );
  return rows[0]?.email || null;
}

/**
 * Used by status notifications.
 * Returns minimal info needed to send emails (email + order_code + totals).
 */
async function getOrderEmailMeta(orderId) {
  const [rows] = await pool.execute(
    `
    SELECT
      u.email,
      o.order_code,
      o.total_amount,
      o.status
    FROM orders o
    JOIN users u ON u.id = o.user_id
    WHERE o.id = ?
    LIMIT 1
    `,
    [orderId]
  );
  return rows[0] || null;
}

/** Generate a temporary unique order code (used to satisfy NOT NULL constraint). */
function makeTempOrderCode() {
  // temp code must be unique to avoid uq_orders_order_code collisions
  return `GM-TMP-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
}

/** Format final order code like GM-000123 */
function formatOrderCode(orderId) {
  return `GM-${String(orderId).padStart(6, "0")}`;
}

/** Fetch order header by id (optionally enforce ownership). */
async function fetchOrderHeader(orderId, userId = null) {
  const params = userId ? [orderId, userId] : [orderId];
  const where = userId ? "WHERE id = ? AND user_id = ?" : "WHERE id = ?";
  const [rows] = await pool.execute(
    `
    SELECT id, order_code, user_id, total_amount, status, payment_status, paid_at, created_at, updated_at,
      shipping_full_name, shipping_address, shipping_city, shipping_notes
    FROM orders
    ${where}
    `,
    params
  );
  return rows[0] || null;
}

/** Fetch order items (join products for name). */
async function fetchOrderItems(orderId) {
  const [rows] = await pool.execute(
    `
    SELECT
      oi.id,
      oi.product_id,
      p.name AS product_name,
      oi.quantity,
      oi.unit_price,
      oi.line_total
    FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = ?
    ORDER BY oi.id ASC
    `,
    [orderId]
  );
  return rows;
}

/**
 * Updates order status and returns updated order (header + items).
 * Also returns helper flags:
 * - _statusChanged: true if status changed
 * - _prevStatus: previous status string
 */
async function updateOrderStatus(orderId, newStatus) {
  const existing = await fetchOrderHeader(orderId, null);
  if (!existing) {
    throw new Error("ORDER_NOT_FOUND");
  }

  const prevStatus = String(existing.status || "").toUpperCase();

  // if status is already the same, do nothing (idempotent)
  if (prevStatus === newStatus) {
    const items = await fetchOrderItems(orderId);
    return { ...existing, items, _statusChanged: false, _prevStatus: prevStatus };
  }

  // update only the status (no other fields)
  await pool.execute(
    `
    UPDATE orders
    SET status = ?, updated_at = NOW()
    WHERE id = ?
    `,
    [newStatus, orderId]
  );

  const updatedHeader = await fetchOrderHeader(orderId, null);
  const updatedItems = await fetchOrderItems(orderId);

  return {
    ...updatedHeader,
    items: updatedItems,
    _statusChanged: true,
    _prevStatus: prevStatus,
  };
}

/**
 * Create a new order with items in a database transaction.
 * Supports idempotency via idempotencyKey (header recommended).
 */
async function createOrder({ userId, items, idempotencyKey = null, shipping = null }) {
  if (!userId || !Array.isArray(items) || items.length === 0) {
    throw new Error("INVALID_ORDER_DATA");
  }

  // Normalize shipping data
  const shippingFullName = shipping?.fullName ? String(shipping.fullName).trim() : null;
  const shippingAddress  = shipping?.address  ? String(shipping.address).trim()  : null;
  const shippingCity     = shipping?.city     ? String(shipping.city).trim()     : null;
  const shippingNotes    = shipping?.notes    ? String(shipping.notes).trim()    : null;

  // Normalize and validate input items (ignore unitPrice from client)
  const normalized = items.map((it) => {
    const productId = Number(it.productId);
    const quantity = Number(it.quantity);

    if (!productId || isNaN(productId) || isNaN(quantity) || quantity <= 0) {
      throw new Error("INVALID_ITEM_DATA");
    }

    return { productId, quantity };
  });

  const productIds = [...new Set(normalized.map((x) => x.productId))];

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Idempotency: if an order already exists for (user_id, idempotency_key), return it
    if (idempotencyKey) {
      const [existingRows] = await connection.execute(
        `
        SELECT id
        FROM orders
        WHERE user_id = ? AND idempotency_key = ?
        LIMIT 1
        `,
        [userId, idempotencyKey]
      );

      if (existingRows.length > 0) {
        const existingId = existingRows[0].id;
        const header = await fetchOrderHeader(existingId, null);
        const orderItems = await fetchOrderItems(existingId);

        await connection.commit();
        return { ...header, items: orderItems, _replayed: true };
      }
    }

    // Load product prices from DB (source of truth)
    const placeholders = productIds.map(() => "?").join(",");
    const [productRows] = await connection.execute(
      `
      SELECT id, name, price
      FROM products
      WHERE id IN (${placeholders})
      `,
      productIds
    );

    if (productRows.length !== productIds.length) {
      throw new Error("INVALID_ITEM_DATA");
    }

    const priceById = new Map(productRows.map((p) => [p.id, Number(p.price)]));

    // Compute totals using DB prices
    const computedItems = normalized.map((it) => {
      const unitPrice = priceById.get(it.productId);
      if (unitPrice === undefined || isNaN(unitPrice) || unitPrice < 0) {
        throw new Error("INVALID_ITEM_DATA");
      }

      const lineTotal = it.quantity * unitPrice;
      return {
        productId: it.productId,
        quantity: it.quantity,
        unitPrice,
        lineTotal,
      };
    });

    const totalAmount = computedItems.reduce((sum, it) => sum + it.lineTotal, 0);

    // Create order header (order_code must be NOT NULL, so insert temp then update)
    const tempOrderCode = makeTempOrderCode();

    let orderId;
    try {
      const [orderResult] = await connection.execute(
        `
        INSERT INTO orders (order_code,
          user_id,
          idempotency_key,
          total_amount,
          status,
          payment_status,
          shipping_full_name,
          shipping_address,
          shipping_city,
          shipping_notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          tempOrderCode,
          userId,
          idempotencyKey,
          totalAmount,
          "PENDING",
          "UNPAID",
          shippingFullName,
          shippingAddress,
          shippingCity,
          shippingNotes,
        ]
      );
      orderId = orderResult.insertId;
    } catch (err) {
      if (err && err.code === "ER_DUP_ENTRY" && idempotencyKey) {
        const [rows] = await connection.execute(
          `
          SELECT id
          FROM orders
          WHERE user_id = ? AND idempotency_key = ?
          LIMIT 1
          `,
          [userId, idempotencyKey]
        );

        if (rows.length > 0) {
          const existingId = rows[0].id;
          const header = await fetchOrderHeader(existingId, null);
          const orderItems = await fetchOrderItems(existingId);

          await connection.commit();
          return { ...header, items: orderItems, _replayed: true };
        }
      }
      throw err;
    }

    // Update to final readable order code
    const finalOrderCode = formatOrderCode(orderId);
    await connection.execute(
      `UPDATE orders SET order_code = ? WHERE id = ?`,
      [finalOrderCode, orderId]
    );

    // Insert order items
    for (const it of computedItems) {
      await connection.execute(
        `
        INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
        VALUES (?, ?, ?, ?, ?)
        `,
        [orderId, it.productId, it.quantity, it.unitPrice, it.lineTotal]
      );
    }

    await connection.commit();

    // Return complete order
    const header = await fetchOrderHeader(orderId, null);
    const orderItems = await fetchOrderItems(orderId);

    return { ...header, items: orderItems, _replayed: false };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

/**
 * Get list of orders (header only).
 * If you want user-only orders, pass userId.
 */
async function listOrders(userId = null) {
  const params = userId ? [userId] : [];
  const where = userId ? "WHERE user_id = ?" : "";

  const [rows] = await pool.execute(
    `
    SELECT id, order_code, user_id, total_amount, status, payment_status, created_at, updated_at
    FROM orders
    ${where}
    ORDER BY created_at DESC
    `,
    params
  );
  return rows;
}

/**
 * Get a single order with its items.
 * If you want to enforce ownership, pass userId.
 */
async function getOrderWithItems(id, userId = null) {
  const order = await fetchOrderHeader(id, userId);
  if (!order) {
    throw new Error("ORDER_NOT_FOUND");
  }

  const items = await fetchOrderItems(id);
  return { ...order, items };
}

module.exports = {
  createOrder,
  listOrders,
  getOrderWithItems,
  getUserEmailById,
  getOrderEmailMeta,
  updateOrderStatus,
};
