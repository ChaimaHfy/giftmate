// src/services/productService.js
// Service layer: business logic for products

const Product = require("../models/Product");

/**
 * Get all active products.
 */
async function listProducts() {
  const products = await Product.getAllProducts();
  return products;
}

/**
 * Get a single product by id.
 */
async function getProduct(id) {
  const product = await Product.getProductById(id);
  if (!product) {
    throw new Error("PRODUCT_NOT_FOUND");
  }
  return product;
}

/**
 * Create a new product with basic validation.
 */
async function createNewProduct({
  name,
  description,
  price,
  category,
  imageKey,
}) {
  if (!name || typeof name !== "string") {
    throw new Error("INVALID_NAME");
  }

  if (price === undefined || Number.isNaN(Number(price))) {
    throw new Error("INVALID_PRICE");
  }

  if (imageKey != null && typeof imageKey !== "string") {
    throw new Error("INVALID_IMAGE_KEY");
  }

  const product = await Product.createProduct({
    name: name.trim(),
    description,
    price: Number(price),
    category,
    imageKey: imageKey ? imageKey.trim() : null,
  });

  return product;
}

/**
 * Update an existing product.
 */
async function updateExistingProduct(
  id,
  { name, description, price, category, imageKey, is_active }
) {
  const existing = await Product.getProductById(id);
  if (!existing) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  const nameToUse = name ?? existing.name;
  const descToUse = description ?? existing.description;
  const priceToUse = price !== undefined ? Number(price) : existing.price;
  const categoryToUse = category ?? existing.category;
  const imageKeyToUse = imageKey !== undefined ? imageKey : existing.imageKey;
  const activeToUse =
    is_active !== undefined ? !!is_active : !!existing.is_active;

  const updated = await Product.updateProduct(id, {
    name: nameToUse,
    description: descToUse,
    price: priceToUse,
    category: categoryToUse,
    imageKey: imageKeyToUse ? String(imageKeyToUse).trim() : null,
    is_active: activeToUse,
  });

  if (!updated) {
    throw new Error("UPDATE_FAILED");
  }

  return await Product.getProductById(id);
}

/**
 * Soft delete product.
 */
async function deleteProduct(id) {
  const existing = await Product.getProductById(id);
  if (!existing) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  const ok = await Product.deactivateProduct(id);
  if (!ok) {
    throw new Error("DELETE_FAILED");
  }

  return true;
}

module.exports = {
  listProducts,
  getProduct,
  createNewProduct,
  updateExistingProduct,
  deleteProduct,
};