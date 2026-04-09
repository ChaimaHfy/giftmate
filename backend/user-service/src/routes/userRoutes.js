// src/routes/userRoutes.js

// Route definitions for user-related endpoints

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// POST /api/v1/users/register
// Register a new user
router.post('/register', userController.register);

// POST /api/v1/users/login
// Login and get a JWT token
router.post('/login', userController.login);

module.exports = router;
