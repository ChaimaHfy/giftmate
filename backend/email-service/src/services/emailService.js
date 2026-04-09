// src/services/emailService.js

const nodemailer = require("nodemailer");
const { marketing } = require("../config/mailchimp");

/**
 * Subscribe user to Mailchimp audience list.
 */
async function subscribeUserToNewsletter({ email, firstName, lastName }) {
  try {
    const response = await marketing.lists.addListMember(
      process.env.MAILCHIMP_AUDIENCE_ID,
      {
        email_address: email,
        status: "subscribed",
        merge_fields: {
          FNAME: firstName || "",
          LNAME: lastName || "",
        },
      }
    );

    return { alreadySubscribed: false, raw: response };
  } catch (err) {
    const body = err.response?.body;
    console.error("Mailchimp subscribe error:", body || err);

    if (body && body.title === "Member Exists") {
      return { alreadySubscribed: true, raw: body };
    }

    throw new Error("SUBSCRIBE_FAILED");
  }
}

/**
 * Create SMTP transporter (Mailpit in dev).
 * If SMTP_USER is empty, nodemailer will connect without auth (Mailpit default).
 */
function makeTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 1025),
    secure: String(process.env.SMTP_SECURE || "false") === "true",
    auth:
      process.env.SMTP_USER && process.env.SMTP_USER.trim().length > 0
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || "" }
        : undefined,
  });
}

/**
 * Order created (UNPAID) email.
 */
async function sendOrderReceivedEmail({ to, orderCode, totalAmount }) {
  const t = makeTransport();

  const subject = `GiftMate - Order received (${orderCode})`;
  const text =
    `We received your order ${orderCode}.\n` +
    `Total: ${Number(totalAmount).toFixed(2)} €\n` +
    `Status: awaiting payment.`;

  await t.sendMail({
    from: process.env.SMTP_FROM || "GiftMate <no-reply@giftmate.test>",
    to,
    subject,
    text,
  });
}

/**
 * Payment confirmed (PAID) email.
 */
async function sendPaymentConfirmedEmail({ to, orderCode, totalAmount }) {
  const t = makeTransport();

  const subject = `GiftMate - Payment confirmed (${orderCode})`;
  const text =
    `Payment received for order ${orderCode}.\n` +
    `Total: ${Number(totalAmount).toFixed(2)} €\n` +
    `Status: confirmed. We will process your shipment.`;

  await t.sendMail({
    from: process.env.SMTP_FROM || "GiftMate <no-reply@giftmate.test>",
    to,
    subject,
    text,
  });
}

/**
 * Order shipped email.
 */
async function sendOrderShippedEmail({ to, orderCode, totalAmount }) {
  const t = makeTransport();

  const subject = `GiftMate - Order shipped (${orderCode})`;
  const text =
    `Good news! Your order ${orderCode} has been shipped.\n` +
    `Total: ${Number(totalAmount).toFixed(2)} €\n` +
    `Status: shipped.`;

  await t.sendMail({
    from: process.env.SMTP_FROM || "GiftMate <no-reply@giftmate.test>",
    to,
    subject,
    text,
  });
}

/**
 * Order delivered email.
 */
async function sendOrderDeliveredEmail({ to, orderCode, totalAmount }) {
  const t = makeTransport();

  const subject = `GiftMate - Order delivered (${orderCode})`;
  const text =
    `Your order ${orderCode} has been delivered.\n` +
    `Total: ${Number(totalAmount).toFixed(2)} €\n` +
    `Status: delivered. Thank you for shopping with GiftMate!`;

  await t.sendMail({
    from: process.env.SMTP_FROM || "GiftMate <no-reply@giftmate.test>",
    to,
    subject,
    text,
  });
}

module.exports = {
  subscribeUserToNewsletter,
  sendOrderReceivedEmail,
  sendPaymentConfirmedEmail,
  sendOrderShippedEmail,
  sendOrderDeliveredEmail,
};
