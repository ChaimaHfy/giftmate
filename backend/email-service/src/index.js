// backend/email-service/src/index.js
// Email service entrypoint

const express = require("express");
const { startConsumers } = require("./messaging/startConsumers");

const app = express();
const PORT = process.env.EMAIL_SERVICE_PORT || 3005;

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "email-service" });
});

app.listen(PORT, () => {
  console.log(`EMAIL_SERVICE_PORT: ${PORT}`);
  console.log("MAILCHIMP_SERVER_PREFIX:", process.env.MAILCHIMP_SERVER_PREFIX);
  console.log(`Email Service running on port ${PORT}`);
});

// Retry RabbitMQ consumer startup until broker is reachable
async function startConsumersWithRetry() {
  const delayMs = 3000;

  while (true) {
    try {
      await startConsumers();
      console.log("RabbitMQ consumers started successfully (email-service).");
      return;
    } catch (err) {
      console.error(
        "Failed to start RabbitMQ consumers (email-service):",
        err
      );
      console.log(`Retrying RabbitMQ connection in ${delayMs / 1000}s...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

startConsumersWithRetry();