// src/index.js

const path = require('path');

// Load environment variables from the monorepo root .env file
require('dotenv').config({
  path: path.resolve(__dirname, '../../../.env'),
});

const express = require('express');
const cors = require('cors');

const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.USER_SERVICE_PORT || 3001;

// Debug: print some env variables at startup (only for development)
console.log('USER_SERVICE_PORT:', PORT);
console.log('MYSQL_HOST:', process.env.MYSQL_HOST);
console.log('MYSQL_DB:', process.env.MYSQL_DB);

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'user-service' });
});

// User routes
app.use('/api/v1/users', userRoutes);

app.listen(PORT, () => {
  console.log(`User Service running on port ${PORT}`);
});
