// src/models/User.js

// Import the MySQL connection pool
const pool = require('../config/db');

/**
 * Insert a new user into the database.
 * @param {Object} params
 * @param {string} params.name
 * @param {string} params.email
 * @param {string} params.passwordHash
 * @returns {Promise<Object>} Created user data (id, name, email)
 */
async function createUser({ name, email, passwordHash }) {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, passwordHash]
  );

  return {
    id: result.insertId,
    name,
    email,
  };
}

/**
 * Find a user by email.
 * @param {string} email
 * @returns {Promise<Object|null>} User row or null if not found
 */
async function findUserByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT id, name, email, password_hash , role FROM users WHERE email = ?',
    [email]
  );

  if (rows.length === 0) {
    return null;
  }

  return rows[0];
}

module.exports = {
  createUser,
  findUserByEmail,
};
