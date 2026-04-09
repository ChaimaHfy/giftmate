// src/config/db.js

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  // In Docker: MYSQL_HOST=db (from docker-compose)
  // In local dev: fall back to 'localhost'
  host: process.env.MYSQL_HOST || 'localhost',
  // Ensure the port is a number; default to 3306
  port: Number(process.env.MYSQL_PORT) || 3306,
  // In Docker: MYSQL_USER=giftmate; locally default to 'root'
  user: process.env.MYSQL_USER || 'root',
  // In Docker: MYSQL_PASSWORD=giftmate; locally default to ''
  password: process.env.MYSQL_PASSWORD || '',
  // In Docker/local: MYSQL_DB=giftmate; default to 'giftmate'
  database: process.env.MYSQL_DB || 'giftmate',
});

module.exports = pool;
