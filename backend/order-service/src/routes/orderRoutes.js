// src/routes/orderRoutes.js
// Route definitions for order-related endpoints

const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");

// GET /api/v1/orders
router.get("/", orderController.getAll);

// GET /api/v1/orders/:id
router.get("/:id", orderController.getById);

// POST /api/v1/orders
router.post("/", orderController.create);

// PATCH /api/v1/orders/:id/status
router.patch("/:id/status", orderController.updateStatus);

module.exports = router;
