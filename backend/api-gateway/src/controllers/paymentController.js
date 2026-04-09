// backend/api-gateway/src/controllers/paymentController.js
// Payment proxy controller (Gateway -> Order Service)

const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || "http://order-service:3003";

/**
 * POST /api/v1/payments/create-checkout-session
 * Gateway overrides userId from JWT to prevent spoofing.
 */
async function createCheckoutSession(req, res) {
  try {
    const orderId = req.body?.orderId;
    if (!orderId) {
      return res.status(400).json({ message: "Missing orderId" });
    }

    const payload = {
      orderId,
      userId: req.user?.userId, // Force userId from JWT
    };

    const resp = await fetch(`${ORDER_SERVICE_URL}/api/v1/payments/create-checkout-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const text = await resp.text();
    return res.status(resp.status).send(text);
  } catch (e) {
    console.error("Gateway create-checkout-session proxy error:", e);
    return res.status(500).json({ message: "Internal server error" });
  }
}



/**
 * POST /api/v1/payments/webhook
 * Public endpoint (no auth). Must forward raw body + stripe-signature header.
 */
async function stripeWebhook(req, res) {
  try {
    const sig = req.headers["stripe-signature"];

    // Ensure we always forward a Buffer
    const rawBody = Buffer.isBuffer(req.rawBody)
      ? req.rawBody
      : Buffer.from(JSON.stringify(req.body || {}));

    const resp = await fetch(`${ORDER_SERVICE_URL}/api/v1/payments/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(sig ? { "Stripe-Signature": sig } : {}),
      },
      body: rawBody,
    });

    const text = await resp.text();
    return res.status(resp.status).send(text);
  } catch (e) {
    console.error("Gateway webhook proxy error:", e);
    return res.status(500).send("Internal server error");
  }
}


module.exports = {
  createCheckoutSession,
  stripeWebhook,
};
