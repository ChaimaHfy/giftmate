// src/routes/giftRoutes.js
const express = require("express");
const {
  createGift,
  getGiftById,
  getAllGifts,
  suggestGiftBox,
} = require("../controllers/giftController");

const router = express.Router();

// POST /api/v1/gifts
router.post("/", createGift);

// GET /api/v1/gifts
router.get("/", getAllGifts);

// GET /api/v1/gifts/:id
router.get("/:id", getGiftById);

// POST /api/v1/gifts/suggest-box
router.post("/suggest-box", suggestGiftBox);

module.exports = router;
