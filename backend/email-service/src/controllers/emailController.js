// src/controllers/emailController.js

const emailService = require("../services/emailService");

/**
 * Subscribe a user to newsletter (Mailchimp marketing)
 */
async function subscribe(req, res) {
  try {
    const { email, firstName, lastName } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const result = await emailService.subscribeUserToNewsletter({
      email,
      firstName,
      lastName,
    });

    return res.json({
      message: result.alreadySubscribed
        ? "Already subscribed"
        : "Subscribed successfully",
      data: result.raw,
    });
  } catch (err) {
    if (err.message === "SUBSCRIBE_FAILED") {
      return res.status(400).json({ message: "Failed to subscribe" });
    }

    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * Order created (UNPAID)
 * POST /api/v1/email/order-received
 * Body: { to, orderCode, totalAmount }
 */
async function sendOrderReceivedEmail(req, res) {
  try {
    const { to, orderCode, totalAmount } = req.body;

    if (!to || !orderCode || totalAmount == null) {
      return res.status(400).json({ message: "Missing fields" });
    }

    await emailService.sendOrderReceivedEmail({ to, orderCode, totalAmount });
    return res.json({ message: "Email sent (order received)", ok: true });
  } catch (err) {
    console.error("Order received email error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * Payment confirmed (PAID)
 * POST /api/v1/email/payment-confirmed
 * Body: { to, orderCode, totalAmount }
 */
async function sendPaymentConfirmedEmail(req, res) {
  try {
    const { to, orderCode, totalAmount } = req.body;

    if (!to || !orderCode || totalAmount == null) {
      return res.status(400).json({ message: "Missing fields" });
    }

    await emailService.sendPaymentConfirmedEmail({ to, orderCode, totalAmount });
    return res.json({ message: "Email sent (payment confirmed)", ok: true });
  } catch (err) {
    console.error("Payment confirmed email error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * Order shipped
 * POST /api/v1/email/order-shipped
 * Body: { to, orderCode, totalAmount }
 */
async function sendOrderShippedEmail(req, res) {
  try {
    const { to, orderCode, totalAmount } = req.body;

    if (!to || !orderCode || totalAmount == null) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // Service sends the email using the configured provider (Mailpit in dev)
    await emailService.sendOrderShippedEmail({ to, orderCode, totalAmount });

    return res.json({ message: "Email sent (order shipped)", ok: true });
  } catch (err) {
    console.error("Order shipped email error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * Order delivered
 * POST /api/v1/email/order-delivered
 * Body: { to, orderCode, totalAmount }
 */
async function sendOrderDeliveredEmail(req, res) {
  try {
    const { to, orderCode, totalAmount } = req.body;

    if (!to || !orderCode || totalAmount == null) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // Service sends the email using the configured provider (Mailpit in dev)
    await emailService.sendOrderDeliveredEmail({ to, orderCode, totalAmount });

    return res.json({ message: "Email sent (order delivered)", ok: true });
  } catch (err) {
    console.error("Order delivered email error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

module.exports = {
  subscribe,
  sendOrderReceivedEmail,
  sendPaymentConfirmedEmail,
  sendOrderShippedEmail,
  sendOrderDeliveredEmail,
};
