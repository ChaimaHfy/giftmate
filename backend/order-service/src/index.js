// src/index.js

const path = require("path");

// Load environment variables from the monorepo root .env file
require("dotenv").config({
  path: path.resolve(__dirname, "../../../.env"),
});

const express = require("express");
const cors = require("cors");

const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();
const PORT = process.env.ORDER_SERVICE_PORT || 3003;

// Debug: print some env variables at startup (development only)
console.log("ORDER_SERVICE_PORT:", PORT);
console.log("MYSQL_HOST:", process.env.MYSQL_HOST);
console.log("MYSQL_DB:", process.env.MYSQL_DB);
console.log("STRIPE_SECRET_KEY present:", Boolean(process.env.STRIPE_SECRET_KEY));
console.log("STRIPE_WEBHOOK_SECRET present:", Boolean(process.env.STRIPE_WEBHOOK_SECRET));

// Enable CORS
app.use(cors());

// Stripe webhook requires RAW body for signature verification.
// Register raw parser ONLY for this route, before JSON parser.
app.use("/api/v1/payments/webhook", express.raw({ type: "application/json" }));

// JSON parser for all other routes (do NOT parse webhook as JSON)
app.use(express.json());



// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "order-service" });
});

// Routes
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/payments", paymentRoutes);

app.listen(PORT, () => {
  console.log(`Order Service running on port ${PORT}`);
});
