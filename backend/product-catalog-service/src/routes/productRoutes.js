// Route definitions for product-related endpoints

const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");
const authMiddleware = require("../middlewares/authMiddleware");
const requireAdmin = require("../middlewares/requireAdmin");

// Public catalog
router.get("/", productController.getAll);
router.get("/:id", productController.getById);

// Admin-only mutations (must be protected also at service level)
router.post("/", authMiddleware, requireAdmin, productController.create);
router.put("/:id", authMiddleware, requireAdmin, productController.update);
router.delete("/:id", authMiddleware, requireAdmin, productController.remove);

module.exports = router;
