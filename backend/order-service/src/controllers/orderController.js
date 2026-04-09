// backend/order-service/src/controllers/orderController.js
// Controller layer: handles HTTP requests and responses for orders

const orderService = require("../services/orderService");
const {
  publishOrderCreated,
  publishOrderStatusChanged,
} = require("../messaging/orderEvents");

/**
 * GET /api/v1/orders
 */
async function getAll(req, res) {
  try {
    const userId = req.query.userId ? Number(req.query.userId) : null;
    if (req.query.userId && isNaN(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }

    const orders = await orderService.listOrders(userId);
    return res.json(orders);
  } catch (err) {
    console.error("Error in getAll orders:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * GET /api/v1/orders/:id
 */
async function getById(req, res) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }

    const userId = req.query.userId ? Number(req.query.userId) : null;
    if (req.query.userId && isNaN(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }

    const order = await orderService.getOrderWithItems(id, userId);
    return res.json(order);
  } catch (err) {
    if (err.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({ message: "Order not found" });
    }

    console.error("Error in getById order:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * POST /api/v1/orders
 * Create a new order
 */
async function create(req, res) {
  try {
    const { userId, items, shipping } = req.body;

    const idempotencyKey =
      req.get("Idempotency-Key") ||
      req.headers["idempotency-key"] ||
      req.body.idempotencyKey ||
      null;

    const order = await orderService.createOrder({
      userId,
      items,
      idempotencyKey,
      shipping,
    });

    const replayed = order._replayed === true;

    // Publish event only for brand new orders
    try {
      if (!replayed) {
        const email = await orderService.getUserEmailById(Number(userId));
        if (email) {
          await publishOrderCreated({
            orderId: order.id,
            userId: Number(userId),
            to: email,
            orderCode: order.order_code,
            totalAmount: order.total_amount,
          });
          console.log("Published event: order.created for", order.order_code);
        } else {
          console.warn("Order created but user email not found:", userId);
        }
      }
    } catch (e) {
      // Do not fail the order if MQ publish fails
      console.error("Order created but event publish failed:", e);
    }

    const statusCode = order._replayed ? 200 : 201;
    delete order._replayed;

    return res.status(statusCode).json(order);
  } catch (err) {
    if (err.message === "INVALID_ORDER_DATA") {
      return res.status(400).json({ message: "Invalid order data" });
    }
    if (err.message === "INVALID_ITEM_DATA") {
      return res.status(400).json({ message: "Invalid item data" });
    }

    console.error("Error in create order:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * PATCH /api/v1/orders/:id/status
 * Admin workflow: update order status (e.g. CONFIRMED -> SHIPPED -> DELIVERED)
 */
async function updateStatus(req, res) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }

    const status = String(req.body?.status || "").toUpperCase().trim();

    const allowed = new Set(["CONFIRMED", "SHIPPED", "DELIVERED"]);
    if (!allowed.has(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updated = await orderService.updateOrderStatus(id, status);

    const statusChanged = updated._statusChanged === true;
    const shouldNotify = status === "SHIPPED" || status === "DELIVERED";

    // Publish event only if status actually changed and we notify this status
    try {
      if (statusChanged && shouldNotify) {
        const meta = await orderService.getOrderEmailMeta(id);

        if (meta?.email) {
          await publishOrderStatusChanged({
            orderId: id,
            userId: updated.user_id,
            to: meta.email,
            orderCode: meta.order_code,
            totalAmount: meta.total_amount,
            status: status,
          });
          console.log("Published event: order.status.changed", status, "for", meta.order_code);
        } else {
          console.warn("Status changed but user email not found for order:", id);
        }
      }
    } catch (mailErr) {
      // Do not fail the request if MQ publish fails
      console.error("Status updated but event publish failed:", mailErr);
    }

    delete updated._statusChanged;
    delete updated._prevStatus;

    return res.json(updated);
  } catch (err) {
    if (err.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({ message: "Order not found" });
    }

    console.error("Error in updateStatus:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

module.exports = {
  getAll,
  getById,
  create,
  updateStatus,
};
