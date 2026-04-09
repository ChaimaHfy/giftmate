// src/routes/giftRoutes.js

// Routes for gift-related operations via API Gateway

const express = require('express');
const axios = require("axios");
const router = express.Router();
const GIFT_SERVICE_URL =
  process.env.GIFT_SERVICE_URL || "http://localhost:3004";
const giftController = require('../controllers/giftController');
const authMiddleware = require('../middlewares/authMiddleware');

// Protect all gift routes with JWT auth middleware
router.use(authMiddleware);

// GET /api/v1/gifts
router.get('/', giftController.getAllGifts);

// GET /api/v1/gifts/:id
router.get('/:id', giftController.getGiftById);

// POST /api/v1/gifts
router.post('/', giftController.createGift);
// Forward POST /api/v1/gifts/suggest-box to Gift Service
router.post("/suggest-box", async (req, res) => {
  try {
    // Forward the payload to the Gift Service
    const response = await axios.post(
      `${GIFT_SERVICE_URL}/api/v1/gifts/suggest-box`,
      req.body,
    );

    res.status(response.status).json(response.data);
  } catch (error) {
    console.error("Error in API Gateway suggest-box:", error.message);
    res
      .status(error.response?.status || 500)
      .json(error.response?.data || { message: "Internal server error" });
  }
});

module.exports = router;
