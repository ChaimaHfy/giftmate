// src/models/Gift.js

const pool = require('../config/db');

/**
 * Insert gift box header
 */
async function createGiftBox({ userId, title, totalPrice }) {
  const [result] = await pool.execute(
    'INSERT INTO gift_boxes (user_id, title, total_price) VALUES (?, ?, ?)',
    [userId, title, totalPrice]
  );

  return result.insertId;
}

/**
 * Insert gift box item
 */
async function addGiftBoxItem({ giftBoxId, productId, quantity, unitPrice, lineTotal }) {
  await pool.execute(
    'INSERT INTO gift_box_items (gift_box_id, product_id, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)',
    [giftBoxId, productId, quantity, unitPrice, lineTotal]
  );
}

/**
 * Get gift box by id
 */
async function getGiftBox(id) {
  const [rows] = await pool.execute(
    'SELECT * FROM gift_boxes WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

/**
 * Get gift box items
 */
async function getGiftBoxItems(id) {
  const [rows] = await pool.execute(
    'SELECT * FROM gift_box_items WHERE gift_box_id = ?',
    [id]
  );
  return rows;
}

module.exports = {
  createGiftBox,
  addGiftBoxItem,
  getGiftBox,
  getGiftBoxItems,
};
