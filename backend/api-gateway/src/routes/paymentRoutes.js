// backend/api-gateway/src/routes/paymentRoutes.js
// Routes for payment operations via API Gateway

const express = require("express");
const router = express.Router();

const paymentController = require("../controllers/paymentController");
const authMiddleware = require("../middlewares/authMiddleware");

// User must be logged in to create checkout session
router.post("/create-checkout-session", authMiddleware, paymentController.createCheckoutSession);

// Webhook must be public (Stripe cannot send JWT)
router.post("/webhook", paymentController.stripeWebhook);

module.exports = router;