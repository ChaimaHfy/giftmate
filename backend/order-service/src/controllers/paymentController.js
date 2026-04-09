// backend/order-service/src/controllers/paymentController.js
// Payment controller (Stripe checkout + webhook)

const pool = require("../config/db");
const Stripe = require("stripe");

const { publishPaymentConfirmed } = require("../messaging/orderEvents");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * POST /api/v1/payments/create-checkout-session
 * Body: { orderId, userId }
 */
async function createCheckoutSession(req, res) {
  try {
    const { orderId, userId } = req.body;

    if (!orderId || !userId) {
      return res.status(400).json({ message: "Missing orderId or userId" });
    }

    const [orderRows] = await pool.execute(
      "SELECT id, user_id, order_code, total_amount, payment_status FROM orders WHERE id = ? LIMIT 1",
      [Number(orderId)]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = orderRows[0];

    if (Number(order.user_id) !== Number(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (String(order.payment_status || "").toUpperCase() === "PAID") {
      return res.status(400).json({ message: "Order already paid" });
    }

    const [itemRows] = await pool.execute(
      `
      SELECT oi.id
      FROM order_items oi
      WHERE oi.order_id = ?
      ORDER BY oi.id ASC
      `,
      [Number(orderId)]
    );

    if (itemRows.length === 0) {
      return res.status(400).json({ message: "Order has no items" });
    }

    const currency = process.env.STRIPE_CURRENCY || "eur";
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    // Expose only one clean line item to Stripe.
    // This avoids showing internal technical products in the payment page.
    const totalAmountCents = Math.round(Number(order.total_amount) * 100);

    if (!Number.isFinite(totalAmountCents) || totalAmountCents <= 0) {
      return res.status(400).json({ message: "Invalid order total" });
    }

    const line_items = [
      {
        price_data: {
          currency,
          product_data: {
            name: "GiftMate curated gift box",
          },
          unit_amount: totalAmountCents,
        },
        quantity: 1,
      },
    ];

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      success_url: `${frontendUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}&orderId=${orderId}`,
      cancel_url: `${frontendUrl}/payment/cancel?orderId=${orderId}`,
      metadata: {
        orderId: String(orderId),
        userId: String(userId),
        orderCode: String(order.order_code || ""),
      },
    });

    return res.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error("Error creating checkout session:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * POST /api/v1/payments/webhook
 * Stripe webhook handler (raw body required)
 */
async function stripeWebhook(req, res) {
  try {
    const sig = req.headers["stripe-signature"];
    const secret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!sig || !secret) {
      return res.status(400).send("Missing Stripe signature or webhook secret");
    }

    let event;
    try {
      // req.body must be a Buffer (raw body), not JSON.
      event = stripe.webhooks.constructEvent(req.body, sig, secret);
    } catch (e) {
      console.error("Stripe webhook signature verification failed:", e.message);
      return res.status(400).send(`Webhook Error: ${e.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      const orderId = session?.metadata?.orderId
        ? Number(session.metadata.orderId)
        : null;

      if (orderId) {
        const [upd] = await pool.execute(
          `
          UPDATE orders
          SET payment_status = 'PAID',
              status = 'CONFIRMED',
              paid_at = NOW(),
              updated_at = NOW()
          WHERE id = ? AND (payment_status IS NULL OR payment_status <> 'PAID')
          `,
          [orderId]
        );

        // Publish event only if we actually transitioned to PAID
        if (upd && upd.affectedRows > 0) {
          try {
            const [uRows] = await pool.execute(
              `
              SELECT u.email, o.order_code, o.total_amount, o.user_id
              FROM orders o
              JOIN users u ON u.id = o.user_id
              WHERE o.id = ?
              LIMIT 1
              `,
              [orderId]
            );

            if (uRows.length > 0) {
              const { email, order_code, total_amount, user_id } = uRows[0];

              if (email) {
                await publishPaymentConfirmed({
                  orderId,
                  userId: Number(user_id),
                  to: email,
                  orderCode: order_code,
                  totalAmount: total_amount,
                });

                console.log(
                  "Published event: payment.confirmed to:",
                  email,
                  "order:",
                  order_code
                );
              }
            }
          } catch (mailErr) {
            console.error("Payment ok but event publish failed:", mailErr);
          }
        }
      }
    }

    return res.json({ received: true });
  } catch (err) {
    console.error("Webhook handler error:", err);
    return res.status(500).send("Webhook handler error");
  }
}

module.exports = {
  createCheckoutSession,
  stripeWebhook,
};