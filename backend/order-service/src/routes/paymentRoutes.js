// src/routes/paymentRoutes.js

const express = require("express");
const router = express.Router();

const paymentController = require("../controllers/paymentController");

// Create Stripe Checkout Session
router.post("/create-checkout-session", paymentController.createCheckoutSession);

// Stripe Webhook (raw body is handled in src/index.js)
router.post("/webhook", paymentController.stripeWebhook);

module.exports = router;
