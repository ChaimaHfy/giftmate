// backend/api-gateway/src/controllers/orderController.js
// Controller for order endpoints, proxying to the Order Service

const axios = require("axios");

const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || "http://localhost:3003";

/**
 * Helper: builds query params based on user role.
 * - ADMIN: no userId filter (see all)
 * - USER: force userId filter
 */
function buildListParams(req) {
  const role = String(req.user?.role || "").toUpperCase();
  if (role === "ADMIN") return {};
  return { userId: req.user?.userId };
}

/**
 * Forward idempotency header to downstream services.
 */
function pickIdempotencyHeader(req) {
  const key = req.get("Idempotency-Key") || req.headers["idempotency-key"];
  return key ? { "Idempotency-Key": key } : {};
}

/**
 * Forward Authorization header to downstream services (optional but recommended).
 */
function pickAuthHeader(req) {
  const auth = req.headers.authorization || req.headers.Authorization;
  return auth ? { Authorization: auth } : {};
}

/**
 * GET /api/v1/orders
 * - USER: returns only own orders
 * - ADMIN: returns all orders
 */
async function getAll(req, res) {
  try {
    const params = buildListParams(req);

    const response = await axios.get(`${ORDER_SERVICE_URL}/api/v1/orders`, {
      params,
      headers: { ...pickAuthHeader(req) },
    });

    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error("Error in API Gateway getAllOrders:", err.response?.data || err.message);
    const status = err.response?.status || 500;
    const data = err.response?.data || { message: "Internal server error" };
    return res.status(status).json(data);
  }
}

/**
 * GET /api/v1/orders/:id
 * - USER: enforced by passing ?userId=<id>
 * - ADMIN: no userId filter
 */
async function getById(req, res) {
  try {
    const { id } = req.params;
    const role = String(req.user?.role || "").toUpperCase();

    const params = role === "ADMIN" ? {} : { userId: req.user?.userId };

    const response = await axios.get(`${ORDER_SERVICE_URL}/api/v1/orders/${id}`, {
      params,
      headers: { ...pickAuthHeader(req) },
    });

    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error("Error in API Gateway getOrderById:", err.response?.data || err.message);
    const status = err.response?.status || 500;
    const data = err.response?.data || { message: "Internal server error" };
    return res.status(status).json(data);
  }
}

/**
 * POST /api/v1/orders
 * Gateway overrides userId from JWT to prevent spoofing.
 */
async function create(req, res) {
  try {
    const payload = { ...req.body, userId: req.user?.userId };

    const response = await axios.post(`${ORDER_SERVICE_URL}/api/v1/orders`, payload, {
      headers: {
        "Content-Type": "application/json",
        ...pickIdempotencyHeader(req),
        ...pickAuthHeader(req),
      },
    });

    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error("Error in API Gateway createOrder:", err.response?.data || err.message);
    const status = err.response?.status || 500;
    const data = err.response?.data || { message: "Internal server error" };
    return res.status(status).json(data);
  }
}

/**
 * PATCH /api/v1/orders/:id/status (ADMIN)
 * Proxies to Order Service.
 */
async function updateStatus(req, res) {
  try {
    const { id } = req.params;

    const response = await axios.patch(
      `${ORDER_SERVICE_URL}/api/v1/orders/${id}/status`,
      req.body,
      {
        headers: {
          "Content-Type": "application/json",
          ...pickAuthHeader(req),
        },
      }
    );

    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error("Error in API Gateway updateOrderStatus:", err.response?.data || err.message);
    const status = err.response?.status || 500;
    const data = err.response?.data || { message: "Internal server error" };
    return res.status(status).json(data);
  }
}

module.exports = {
  getAll,
  getById,
  create,
  updateStatus,
};
