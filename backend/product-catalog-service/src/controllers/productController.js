// src/controllers/productController.js
// Controller layer: handles HTTP requests and responses for products

const productService = require("../services/productService");

/**
 * GET /api/v1/products
 */
async function getAll(req, res) {
  try {
    const products = await productService.listProducts();
    return res.json(products);
  } catch (err) {
    console.error("Error in getAll products:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * GET /api/v1/products/:id
 */
async function getById(req, res) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const product = await productService.getProduct(id);
    return res.json(product);
  } catch (err) {
    if (err.message === "PRODUCT_NOT_FOUND") {
      return res.status(404).json({ message: "Product not found" });
    }
    console.error("Error in getById product:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * POST /api/v1/products
 */
async function create(req, res) {
  try {
    const { name, description, price, category, imageKey } = req.body;

    const product = await productService.createNewProduct({
      name,
      description,
      price,
      category,
      imageKey,
    });

    return res.status(201).json(product);
  } catch (err) {
    if (err.message === "INVALID_NAME") {
      return res.status(400).json({ message: "Invalid product name" });
    }
    if (err.message === "INVALID_PRICE") {
      return res.status(400).json({ message: "Invalid product price" });
    }
    if (err.message === "INVALID_IMAGE_KEY") {
      return res.status(400).json({ message: "Invalid product image key" });
    }

    console.error("Error in create product:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * PUT /api/v1/products/:id
 */
async function update(req, res) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const { name, description, price, category, imageKey, is_active } = req.body;

    const updated = await productService.updateExistingProduct(id, {
      name,
      description,
      price,
      category,
      imageKey,
      is_active,
    });

    return res.json(updated);
  } catch (err) {
    if (err.message === "PRODUCT_NOT_FOUND") {
      return res.status(404).json({ message: "Product not found" });
    }

    console.error("Error in update product:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * DELETE /api/v1/products/:id
 * Soft delete (set is_active = 0)
 */
async function remove(req, res) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    await productService.deleteProduct(id);
    return res.status(204).send();
  } catch (err) {
    if (err.message === "PRODUCT_NOT_FOUND") {
      return res.status(404).json({ message: "Product not found" });
    }

    console.error("Error in remove product:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};