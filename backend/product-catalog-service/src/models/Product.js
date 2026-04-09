// src/models/Product.js
// Model layer: direct queries to the products table

const pool = require("../config/db");

/**
 * Get all active products.
 */
async function getAllProducts() {
  const [rows] = await pool.execute(
    `
    SELECT
      id,
      name,
      description,
      price,
      category,
      image_key AS imageKey,
      is_active,
      created_at,
      updated_at
    FROM products
    WHERE is_active = 1
    `
  );
  return rows;
}

/**
 * Get a single product by id.
 */
async function getProductById(id) {
  const [rows] = await pool.execute(
    `
    SELECT
      id,
      name,
      description,
      price,
      category,
      image_key AS imageKey,
      is_active,
      created_at,
      updated_at
    FROM products
    WHERE id = ? AND is_active = 1
    `,
    [id]
  );
  return rows[0] || null;
}

/**
 * Create a new product.
 */
async function createProduct({ name, description, price, category, imageKey }) {
  const [result] = await pool.execute(
    `
    INSERT INTO products (name, description, price, category, image_key)
    VALUES (?, ?, ?, ?, ?)
    `,
    [name, description || null, price, category || null, imageKey || null]
  );

  return {
    id: result.insertId,
    name,
    description,
    price,
    category,
    imageKey: imageKey || null,
    is_active: 1,
  };
}

/**
 * Update an existing product.
 */
async function updateProduct(
  id,
  { name, description, price, category, imageKey, is_active }
) {
  const [result] = await pool.execute(
    `
    UPDATE products
    SET
      name = ?,
      description = ?,
      price = ?,
      category = ?,
      image_key = ?,
      is_active = ?
    WHERE id = ?
    `,
    [
      name,
      description || null,
      price,
      category || null,
      imageKey || null,
      is_active ? 1 : 0,
      id,
    ]
  );

  return result.affectedRows > 0;
}

/**
 * Soft delete: set is_active = 0
 */
async function deactivateProduct(id) {
  const [result] = await pool.execute(
    "UPDATE products SET is_active = 0 WHERE id = ?",
    [id]
  );
  return result.affectedRows > 0;
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deactivateProduct,
};