// src/index.js
const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, "../../../.env"),
});

const express = require("express");
const cors = require("cors");
const giftRoutes = require("./routes/giftRoutes");

const app = express();
const PORT = process.env.GIFT_SERVICE_PORT || 3004;

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "gift-builder-service" });
});

// All gift routes: /api/v1/gifts/...
app.use("/api/v1/gifts", giftRoutes);

app.listen(PORT, () => {
  console.log(`Gift Builder Service running on port ${PORT}`);
});
