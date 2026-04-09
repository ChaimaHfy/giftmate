// src/controllers/giftController.js
const giftService = require("../services/giftService");

// POST /api/v1/gifts
// Create a new custom gift box with selected products
async function createGift(req, res) {
  try {
    const { userId, title, items } = req.body;
    const gift = await giftService.createGift({ userId, title, items });
    res.status(201).json(gift);
  } catch (error) {
    console.error("Error in createGift:", error);

    if (error.message === "INVALID_GIFT_DATA") {
      return res.status(400).json({ message: "Invalid gift data" });
    }

    if (error.message === "INVALID_ITEM_DATA") {
      return res.status(400).json({ message: "Invalid gift item data" });
    }

    res.status(500).json({ message: "Failed to create gift" });
  }
}

// GET /api/v1/gifts/:id
// Get a single gift box by id
async function getGiftById(req, res) {
  try {
    const { id } = req.params;
    const gift = await giftService.getGiftById(id);
    res.json(gift);
  } catch (error) {
    console.error("Error in getGiftById:", error);

    if (error.message === "GIFT_NOT_FOUND") {
      return res.status(404).json({ message: "Gift not found" });
    }

    res.status(500).json({ message: "Failed to fetch gift" });
  }
}

// GET /api/v1/gifts
// List all gift boxes
async function getAllGifts(req, res) {
  try {
    const gifts = await giftService.getAllGifts();
    res.json(gifts);
  } catch (error) {
    console.error("Error in getAllGifts:", error);
    res.status(500).json({ message: "Failed to fetch gifts" });
  }
}

// POST /api/v1/gifts/suggest-box
// Build a suggested gift box based on wizard answers
async function suggestGiftBox(req, res) {
  try {
    const payload = req.body; // occasion, recipientType, budget, interests
    const suggestion = await giftService.buildSuggestedBox(payload);
    res.json(suggestion);
  } catch (error) {
    console.error("Error in suggestGiftBox:", error);
    res.status(500).json({ message: "Failed to generate gift box" });
  }
}

module.exports = {
  createGift,
  getGiftById,
  getAllGifts,
  suggestGiftBox,
};
