// src/routes/emailRoutes.js

// Routes for email-related operations via API Gateway

const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');

// POST /api/v1/email/subscribe
router.post('/subscribe', emailController.subscribe);

// POST /api/v1/email/send-order-email
router.post('/send-order-email', emailController.sendOrderEmail);

module.exports = router;
