// src/controllers/emailController.js

// Controller for email-related endpoints, proxying to the Email Service

const axios = require('axios');

const EMAIL_SERVICE_URL = process.env.EMAIL_SERVICE_URL || 'http://localhost:3005';

/**
 * POST /api/v1/email/subscribe
 * Proxy to Email Service: POST /api/v1/email/subscribe
 */
async function subscribe(req, res) {
  try {
    // Forward the incoming body to the Email Service
    const response = await axios.post(
      `${EMAIL_SERVICE_URL}/api/v1/email/subscribe`,
      req.body
    );

    // Return the same status and data from the Email Service
    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Error in API Gateway subscribe:');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else if (err.request) {
      console.error('No response from Email Service');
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
 * POST /api/v1/email/send-order-email
 * Proxy to Email Service: POST /api/v1/email/send-order-email
 * (optional, for future order confirmation emails)
 */
async function sendOrderEmail(req, res) {
  try {
    const response = await axios.post(
      `${EMAIL_SERVICE_URL}/api/v1/email/send-order-email`,
      req.body
    );

    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Error in API Gateway sendOrderEmail:');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else if (err.request) {
      console.error('No response from Email Service');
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
  subscribe,
  sendOrderEmail,
};
