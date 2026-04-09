// Service layer: business logic for user registration and login

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// JWT secret (set JWT_SECRET in .env/.env.docker)
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
const SALT_ROUNDS = 10;

/**
 * Register a new user.
 * - Check if email already exists
 * - Hash the password
 * - Save user in the database
 */
async function registerUser({ name, email, password }) {
  const existing = await User.findUserByEmail(email);
  if (existing) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Default role for new users
  const role = "USER";

  const user = await User.createUser({
    name,
    email,
    passwordHash,
    role,
  });

  return user;
}

/**
 * Login a user.
 * - Check if user exists
 * - Compare password
 * - Generate a JWT token (includes role)
 */
async function loginUser({ email, password }) {
  const user = await User.findUserByEmail(email);

  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const role = (user.role || "USER").toUpperCase();

  // Create a JWT token with basic user info + role
  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role,
    },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role,
    },
  };
}

module.exports = {
  registerUser,
  loginUser,
};
