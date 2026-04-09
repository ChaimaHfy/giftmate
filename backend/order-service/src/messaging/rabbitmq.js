// backend/order-service/src/messaging/rabbitmq.js
// RabbitMQ helper (lazy connect + reconnect + publish)

const amqp = require("amqplib");
const crypto = require("crypto");

const RABBITMQ_URL =
  process.env.RABBITMQ_URL || "amqp://guest:guest@rabbitmq:5672";
const EXCHANGE = process.env.RABBITMQ_EXCHANGE || "giftmate.events";

let connection = null;
let channel = null;
let connecting = null;

// Ensure a channel exists (connect once, reconnect on close)
async function getChannel() {
  if (channel) return channel;
  if (connecting) return connecting;

  connecting = (async () => {
    connection = await amqp.connect(RABBITMQ_URL);

    connection.on("error", (err) => {
      console.error("RabbitMQ connection error (order-service):", err.message);
    });

    connection.on("close", () => {
      console.warn("RabbitMQ connection closed (order-service). Reconnecting...");
      connection = null;
      channel = null;
      connecting = null;
    });

    channel = await connection.createChannel();
    await channel.assertExchange(EXCHANGE, "topic", { durable: true });
    return channel;
  })();

  return connecting;
}

// Publish an event with standard envelope (supports deterministic eventId)
async function publish(routingKey, data, opts = {}) {
  const ch = await getChannel();

  const eventId =
    opts.eventId ||
    (crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString("hex"));

  const envelope = {
    eventId,
    type: routingKey,
    occurredAt: new Date().toISOString(),
    data,
  };

  const payload = Buffer.from(JSON.stringify(envelope), "utf8");

  ch.publish(EXCHANGE, routingKey, payload, {
    contentType: "application/json",
    persistent: true,
    messageId: eventId, // Helps debugging; not true dedup by itself
  });

  return eventId;
}

module.exports = { publish };
