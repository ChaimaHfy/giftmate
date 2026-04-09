// src/controllers/giftController.js

// Controller for gift endpoints, proxying to the Gift Builder Service

const axios = require('axios');

const GIFT_SERVICE_URL = process.env.GIFT_SERVICE_URL || 'http://localhost:3004';

/**
 * GET /api/v1/gifts
 * Proxy to Gift Service: GET /api/v1/gifts
 */
async function getAllGifts(req, res) {
  try {
    const response = await axios.get(`${GIFT_SERVICE_URL}/api/v1/gifts`);
    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Error in API Gateway getAllGifts:');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else if (err.request) {
      console.error('No response from Gift Service');
      console.error('Code:', err.code);
    } else {
      console.error('Message:', err.message);
    }

    const status = err.response?.status || 500;
    const data = err.response?.data || { message: 'Internal server error' };
    return res.status(status).json(data);
  }
}

/**
 * GET /api/v1/gifts/:id
 * Proxy to Gift Service: GET /api/v1/gifts/:id
 */
async function getGiftById(req, res) {
  try {
    const { id } = req.params;
    const response = await axios.get(`${GIFT_SERVICE_URL}/api/v1/gifts/${id}`);
    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Error in API Gateway getGiftById:');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else if (err.request) {
      console.error('No response from Gift Service');
      console.error('Code:', err.code);
    } else {
      console.error('Message:', err.message);
    }

    const status = err.response?.status || 500;
    const data = err.response?.data || { message: 'Internal server error' };
    return res.status(status).json(data);
  }
}

/**
 * POST /api/v1/gifts
 * Proxy to Gift Service: POST /api/v1/gifts
 */
async function createGift(req, res) {
  try {
    // Forward the body directly to the Gift Service
    const response = await axios.post(
      `${GIFT_SERVICE_URL}/api/v1/gifts`,
      req.body
    );

    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Error in API Gateway createGift:');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else if (err.request) {
      console.error('No response from Gift Service');
      console.error('Code:', err.code);
    } else {
      console.error('Message:', err.message);
    }

    const status = err.response?.status || 500;
    const data = err.response?.data || { message: 'Internal server error' };
    return res.status(status).json(data);
  }
}

module.exports = {
  getAllGifts,
  getGiftById,
  createGift,
};
