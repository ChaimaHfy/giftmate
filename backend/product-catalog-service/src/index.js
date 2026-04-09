// src/index.js

const path = require('path');

// Load environment variables from the monorepo root .env file
require('dotenv').config({
  path: path.resolve(__dirname, '../../../.env'),
});

const express = require('express');
const cors = require('cors');
const productRoutes = require('./routes/productRoutes');

const app = express();
const PORT = process.env.PRODUCT_SERVICE_PORT || 3002;

// Debug: print some env variables at startup (development only)
console.log('PRODUCT_SERVICE_PORT:', PORT);
console.log('MYSQL_HOST:', process.env.MYSQL_HOST);
console.log('MYSQL_DB:', process.env.MYSQL_DB);

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'product-catalog-service' });
});

// Product routes
app.use('/api/v1/products', productRoutes);

app.listen(PORT, () => {
  console.log(`Product Catalog Service running on port ${PORT}`);
});
