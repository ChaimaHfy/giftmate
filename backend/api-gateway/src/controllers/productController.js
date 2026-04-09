// Controller for product endpoints, proxying to Product Catalog Service

const axios = require("axios");

// Support both env names
const PRODUCT_SERVICE_URL =
  process.env.PRODUCT_SERVICE_URL ||
  process.env.PRODUCT_CATALOG_SERVICE_URL ||
  "http://product-catalog-service:3002";

function pickAuthHeader(req) {
  const auth = req.headers.authorization || req.headers.Authorization;
  return auth ? { Authorization: auth } : {};
}

/**
 * GET /api/v1/products
 */
async function getAllProducts(req, res) {
  try {
    const response = await axios.get(`${PRODUCT_SERVICE_URL}/api/v1/products`);
    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error("Error in API Gateway getAllProducts:", err.response?.data || err.message);
    const status = err.response?.status || 500;
    const data = err.response?.data || { message: "Internal server error" };
    return res.status(status).json(data);
  }
}

/**
 * GET /api/v1/products/:id
 */
async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const response = await axios.get(`${PRODUCT_SERVICE_URL}/api/v1/products/${id}`);
    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error("Error in API Gateway getProductById:", err.response?.data || err.message);
    const status = err.response?.status || 500;
    const data = err.response?.data || { message: "Internal server error" };
    return res.status(status).json(data);
  }
}

/**
 * POST /api/v1/products (ADMIN)
 */
async function createProduct(req, res) {
  try {
    const response = await axios.post(
      `${PRODUCT_SERVICE_URL}/api/v1/products`,
      req.body,
      { headers: { ...pickAuthHeader(req) } }
    );
    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error("Error in API Gateway createProduct:", err.response?.data || err.message);
    const status = err.response?.status || 500;
    const data = err.response?.data || { message: "Internal server error" };
    return res.status(status).json(data);
  }
}

/**
 * PUT /api/v1/products/:id (ADMIN)
 */
async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const response = await axios.put(
      `${PRODUCT_SERVICE_URL}/api/v1/products/${id}`,
      req.body,
      { headers: { ...pickAuthHeader(req) } }
    );
    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error("Error in API Gateway updateProduct:", err.response?.data || err.message);
    const status = err.response?.status || 500;
    const data = err.response?.data || { message: "Internal server error" };
    return res.status(status).json(data);
  }
}

/**
 * DELETE /api/v1/products/:id (ADMIN)
 */
async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const response = await axios.delete(
      `${PRODUCT_SERVICE_URL}/api/v1/products/${id}`,
      { headers: { ...pickAuthHeader(req) } }
    );
    // product-catalog-service returns 204, so just pass it
    return res.status(response.status).send(response.data);
  } catch (err) {
    console.error("Error in API Gateway deleteProduct:", err.response?.data || err.message);
    const status = err.response?.status || 500;
    const data = err.response?.data || { message: "Internal server error" };
    return res.status(status).json(data);
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
