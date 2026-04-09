// backend/email-service/src/messaging/rabbitmq.js
// RabbitMQ helper (consume with durable queue + safe reconnect)

const amqp = require("amqplib");

const RABBITMQ_URL =
  process.env.RABBITMQ_URL || "amqp://guest:guest@rabbitmq:5672";
const EXCHANGE = process.env.RABBITMQ_EXCHANGE || "giftmate.events";

let connection = null;
let channel = null;
let connecting = null;

async function getChannel() {
  if (channel) return channel;
  if (connecting) return connecting;

  const promise = (async () => {
    try {
      const conn = await amqp.connect(RABBITMQ_URL);

      conn.on("error", (err) => {
        console.error("RabbitMQ connection error (email-service):", err.message);
      });

      conn.on("close", () => {
        console.warn("RabbitMQ connection closed (email-service). Reconnecting...");
        connection = null;
        channel = null;
        connecting = null;
      });

      const ch = await conn.createChannel();
      await ch.assertExchange(EXCHANGE, "topic", { durable: true });

      connection = conn;
      channel = ch;

      return ch;
    } catch (err) {
      // Clear cached state so the next retry can create a fresh connection
      connection = null;
      channel = null;
      throw err;
    } finally {
      // Always release the in-flight promise
      if (connecting === promise) {
        connecting = null;
      }
    }
  })();

  connecting = promise;
  return promise;
}

// Consume messages for routing keys on a durable queue
async function consume(queueName, routingKeys, onMessage) {
  const ch = await getChannel();

  await ch.assertQueue(queueName, { durable: true });

  for (const key of routingKeys) {
    await ch.bindQueue(queueName, EXCHANGE, key);
  }

  await ch.prefetch(10);

  await ch.consume(queueName, async (msg) => {
    if (!msg) return;

    try {
      const raw = msg.content.toString("utf8");
      const event = JSON.parse(raw);
      await onMessage(event);
      ch.ack(msg);
    } catch (err) {
      console.error(
        "RabbitMQ message handling failed (email-service):",
        err.message
      );
      // Do not requeue poison messages
      ch.nack(msg, false, false);
    }
  });
}

module.exports = { consume };