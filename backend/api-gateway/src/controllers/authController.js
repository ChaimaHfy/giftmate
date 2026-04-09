// src/controllers/authController.js

// Controller for auth endpoints, proxying to the User Service

const axios = require('axios');

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:3001';

/**
 * POST /api/v1/auth/register
 * Proxy to User Service: POST /api/v1/users/register
 */
async function register(req, res) {
  try {
    const response = await axios.post(
      `${USER_SERVICE_URL}/api/v1/users/register`,
      req.body
    );

    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Error in API Gateway register:');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else if (err.request) {
      console.error('No response from User Service');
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
 * POST /api/v1/auth/login
 * Proxy to User Service: POST /api/v1/users/login
 */
async function login(req, res) {
  try {
    const response = await axios.post(
      `${USER_SERVICE_URL}/api/v1/users/login`,
      req.body
    );

    // response.data contain { token, user: {...} } of user-service
    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Error in API Gateway login:');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else if (err.request) {
      console.error('No response from User Service');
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
  register,
  login,
};
