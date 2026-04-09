// backend/email-service/src/routes/emailRoutes.js

const express = require("express");
const router = express.Router();
const emailController = require("../controllers/emailController");

// Newsletter signup
router.post("/subscribe", emailController.subscribe);

// Order created (UNPAID)
router.post("/order-received", emailController.sendOrderReceivedEmail);

// Payment confirmed (PAID)
router.post("/payment-confirmed", emailController.sendPaymentConfirmedEmail);

// Status notifications
router.post("/order-shipped", emailController.sendOrderShippedEmail);
router.post("/order-delivered", emailController.sendOrderDeliveredEmail);

module.exports = router;
