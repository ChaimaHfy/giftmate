// backend/api-gateway/src/routes/orderRoutes.js
// Routes for order operations via API Gateway

const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");
const authMiddleware = require("../middlewares/authMiddleware");
const requireAdmin = require("../middlewares/requireAdmin");

// All order endpoints require login
router.get("/", authMiddleware, orderController.getAll);
router.get("/:id", authMiddleware, orderController.getById);
router.post("/", authMiddleware, orderController.create);

// Admin-only status updates
router.patch("/:id/status", authMiddleware, requireAdmin, orderController.updateStatus);

module.exports = router;
