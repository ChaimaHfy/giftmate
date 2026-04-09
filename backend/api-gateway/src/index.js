// backend/api-gateway/src/index.js

const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, "../../../.env"),
});

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const giftRoutes = require("./routes/giftRoutes");
const emailRoutes = require("./routes/emailRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();
const PORT = process.env.API_GATEWAY_PORT || 4000;

console.log("API_GATEWAY_PORT:", PORT);
console.log("USER_SERVICE_URL:", process.env.USER_SERVICE_URL);
console.log("PRODUCT_SERVICE_URL:", process.env.PRODUCT_SERVICE_URL);
console.log("ORDER_SERVICE_URL:", process.env.ORDER_SERVICE_URL);
console.log("GIFT_SERVICE_URL:", process.env.GIFT_SERVICE_URL);
console.log("EMAIL_SERVICE_URL:", process.env.EMAIL_SERVICE_URL);

app.use(cors());
// Keep raw body for Stripe webhook proxy
app.use(
  express.json({
    verify: (req, res, buf) => {
      if (req.originalUrl === "/api/v1/payments/webhook") {
        req.rawBody = buf;
      }
    },
  })
);


app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "api-gateway" });
});

// Auth routes
app.use("/api/v1/auth", authRoutes);

// Optional alias for backwards compatibility (so /api/v1/users/login works too)
app.use("/api/v1/users", authRoutes);

// Product routes
app.use("/api/v1/products", productRoutes);

// Order routes
app.use("/api/v1/orders", orderRoutes);

// Gift routes
app.use("/api/v1/gifts", giftRoutes);

// Email routes
app.use("/api/v1/email", emailRoutes);

// Payment routes
app.use("/api/v1/payments", paymentRoutes);

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
