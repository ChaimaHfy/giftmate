// backend/email-service/src/messaging/consumers.js
// RabbitMQ consumers for email-service

const { consume } = require("./rabbitmq");
const emailService = require("../services/emailService");

// Simple in-memory dedup (good for dev; eventId is deterministic from producer)
const seen = new Map();
const TTL_MS = Number(process.env.EVENT_DEDUP_TTL_MS || 24 * 60 * 60 * 1000);

function alreadyProcessed(eventId) {
  if (!eventId) return false;

  const now = Date.now();

  // Periodic cleanup (cheap)
  for (const [k, t] of seen.entries()) {
    if (now - t > TTL_MS) seen.delete(k);
  }

  if (seen.has(eventId)) return true;
  seen.set(eventId, now);
  return false;
}

async function handleEvent(event) {
  const eventId = event?.eventId;
  const type = String(event?.type || "");
  const data = event?.data || {};

  if (alreadyProcessed(eventId)) {
    console.log("Skip duplicate event:", type, eventId);
    return;
  }

  if (type === "order.created") {
    await emailService.sendOrderReceivedEmail({
      to: data.to,
      orderCode: data.orderCode,
      totalAmount: data.totalAmount,
    });
    console.log("Email sent for event: order.created", data.orderCode);
    return;
  }

  if (type === "payment.confirmed") {
    await emailService.sendPaymentConfirmedEmail({
      to: data.to,
      orderCode: data.orderCode,
      totalAmount: data.totalAmount,
    });
    console.log("Email sent for event: payment.confirmed", data.orderCode);
    return;
  }

  if (type === "order.status.changed") {
    const status = String(data.status || "").toUpperCase();

    if (status === "SHIPPED") {
      await emailService.sendOrderShippedEmail({
        to: data.to,
        orderCode: data.orderCode,
        totalAmount: data.totalAmount,
      });
      console.log("Email sent for event: order.status.changed SHIPPED", data.orderCode);
      return;
    }

    if (status === "DELIVERED") {
      await emailService.sendOrderDeliveredEmail({
        to: data.to,
        orderCode: data.orderCode,
        totalAmount: data.totalAmount,
      });
      console.log("Email sent for event: order.status.changed DELIVERED", data.orderCode);
      return;
    }

    console.log("Ignore status (no email):", status);
    return;
  }

  console.log("Ignore unknown event type:", type);
}

async function startEmailConsumers() {
  // Durable queue for this service
  const queueName = process.env.EMAIL_QUEUE_NAME || "giftmate.email";

  await consume(queueName, ["order.created", "payment.confirmed", "order.status.changed"], handleEvent);
}

module.exports = { startEmailConsumers };
