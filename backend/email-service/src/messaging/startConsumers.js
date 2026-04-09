// backend/email-service/src/messaging/startConsumers.js
// Register RabbitMQ consumers for domain events

const { consume } = require("./rabbitmq");
const emailService = require("../services/emailService");

async function startConsumers() {
  const queueName = "email-service.queue";

  await consume(
    queueName,
    ["order.created", "order.status.changed", "payment.confirmed"],
    async (event) => {
      const type = String(event?.type || "");
      const data = event?.data || {};

      if (type === "order.created") {
        await emailService.sendOrderReceivedEmail({
          to: data.email,
          orderCode: data.orderCode,
          totalAmount: data.totalAmount,
        });
        return;
      }

      if (type === "payment.confirmed") {
        const recipient = data.email || data.to ;
        await emailService.sendPaymentConfirmedEmail({
          to: recipient,
          orderCode: data.orderCode,
          totalAmount: data.totalAmount,
        });
        return;
      }

      if (type === "order.status.changed") {
        const status = String(data.status || "").toUpperCase();

        if (status === "SHIPPED") {
          await emailService.sendOrderShippedEmail({
            to: data.email,
            orderCode: data.orderCode,
            totalAmount: data.totalAmount,
          });
          return;
        }

        if (status === "DELIVERED") {
          await emailService.sendOrderDeliveredEmail({
            to: data.email,
            orderCode: data.orderCode,
            totalAmount: data.totalAmount,
          });
          return;
        }

        return;
      }
    }
  );

  console.log("RabbitMQ consumers started (email-service).");
}

module.exports = { startConsumers };
