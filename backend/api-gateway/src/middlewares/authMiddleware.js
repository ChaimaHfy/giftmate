// Middleware to protect routes using JWT tokens.
// It expects an Authorization header with format: "Bearer <token>".

const jwt = require("jsonwebtoken");

/**
 * Express middleware that validates a JWT and attaches
 * the decoded user information to req.user.
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || req.headers.Authorization;

  if (!authHeader || !String(authHeader).startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization header missing or invalid" });
  }

  const token = String(authHeader).split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Normalize user fields
    const role = (decoded?.role || "USER").toUpperCase();

    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role,
    };

    // Convenience alias
    req.user.id = decoded.userId;

    return next();
  } catch (err) {
    console.error("JWT verification failed in API Gateway:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = authMiddleware;
