// backend/order-service/src/messaging/orderEvents.js
// Event helpers for Order Service -> RabbitMQ

const { publish } = require("./rabbitmq");

// Deterministic event ids (helps consumer dedup)
function eventIdForOrderCreated(orderId) {
  return `order:${orderId}:created`;
}
function eventIdForPaymentConfirmed(orderId) {
  return `order:${orderId}:payment_confirmed`;
}
function eventIdForStatusChanged(orderId, status) {
  return `order:${orderId}:status:${String(status || "").toUpperCase()}`;
}

async function publishOrderCreated({ orderId, userId, to, email, orderCode, totalAmount }) {
  const recipient = to || email;

  return publish(
    "order.created",
    { orderId, userId, to: recipient, email: recipient, orderCode, totalAmount },
    { eventId: eventIdForOrderCreated(orderId) }
  );
}

async function publishPaymentConfirmed({ orderId, userId, to, email, orderCode, totalAmount }) {
  const recipient = to || email;

  return publish(
    "payment.confirmed",
    { orderId, userId, to: recipient, email: recipient, orderCode, totalAmount },
    { eventId: eventIdForPaymentConfirmed(orderId) }
  );
}

async function publishOrderStatusChanged({
  orderId,
  userId,
  to,
  email,
  orderCode,
  totalAmount,
  status,
}) {
  const s = String(status || "").toUpperCase();
  const recipient = to || email;

  return publish(
    "order.status.changed",
    {
      orderId,
      userId,
      to: recipient,
      email: recipient,
      orderCode,
      totalAmount,
      status: s,
    },
    { eventId: eventIdForStatusChanged(orderId, s) }
  );
}

module.exports = {
  publishOrderCreated,
  publishPaymentConfirmed,
  publishOrderStatusChanged,
};