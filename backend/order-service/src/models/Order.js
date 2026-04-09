// src/models/Order.js

// Model layer: direct queries to orders and order_items tables

const pool = require('../config/db');

/**
 * Create a new order row (without items).
 * Returns the created order id.
 */
async function createOrderHeader({ userId, totalAmount, status }) {
  const [result] = await pool.execute(
    'INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)',
    [userId, totalAmount, status]
  );

  return result.insertId;
}

/**
 * Insert a single order item row.
 */
async function createOrderItem({ orderId, productId, quantity, unitPrice, lineTotal }) {
  await pool.execute(
    'INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)',
    [orderId, productId, quantity, unitPrice, lineTotal]
  );
}

/**
 * Get all orders (without items).
 */
async function getAllOrders() {
  const [rows] = await pool.execute(
    'SELECT id, user_id, total_amount, status, created_at, updated_at FROM orders ORDER BY created_at DESC'
  );
  return rows;
}

/**
 * Get a single order by id (header only).
 */
async function getOrderById(id) {
  const [rows] = await pool.execute(
    'SELECT id, user_id, total_amount, status, created_at, updated_at FROM orders WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

/**
 * Get items for a specific order id.
 */
async function getOrderItems(orderId) {
  const [rows] = await pool.execute(
    `SELECT id, order_id, product_id, quantity, unit_price, line_total, created_at
     FROM order_items
     WHERE order_id = ?`,
    [orderId]
  );
  return rows;
}

module.exports = {
  createOrderHeader,
  createOrderItem,
  getAllOrders,
  getOrderById,
  getOrderItems,
};
