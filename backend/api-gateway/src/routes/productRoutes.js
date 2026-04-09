// Routes for product-related operations via API Gateway

const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");
const authMiddleware = require("../middlewares/authMiddleware");
const requireAdmin = require("../middlewares/requireAdmin");

// Public catalog
router.get("/", productController.getAllProducts);
router.get("/:id", productController.getProductById);

// Admin only
router.post("/", authMiddleware, requireAdmin, productController.createProduct);
router.put("/:id", authMiddleware, requireAdmin, productController.updateProduct);
router.delete("/:id", authMiddleware, requireAdmin, productController.deleteProduct);

module.exports = router;
