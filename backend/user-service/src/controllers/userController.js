// Controller layer: receives HTTP requests, calls services, returns HTTP responses

const userService = require("../services/userService");

/**
 * Handle user registration request.
 * Expected body: { name, email, password }
 */
async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const user = await userService.registerUser({ name, email, password });

    return res.status(201).json(user);
  } catch (err) {
    if (err.message === "EMAIL_ALREADY_EXISTS") {
      return res.status(409).json({ message: "Email already in use" });
    }

    console.error("Error in register controller:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * Log in a user and return a JWT token (+ role).
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    // Basic input validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const result = await userService.loginUser({ email, password });
    return res.json(result);
  } catch (err) {
    if (err.message === "INVALID_CREDENTIALS") {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    console.error("Error in user login:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

module.exports = {
  register,
  login,
};
