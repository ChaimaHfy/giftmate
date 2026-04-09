// Middleware to protect routes using JWT tokens.
// It expects an Authorization header with format: "Bearer <token>".

const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || req.headers.Authorization;

  if (!authHeader || !String(authHeader).startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Authorization header missing or invalid" });
  }

  const token = String(authHeader).split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    console.error(
      "JWT verification failed in product-catalog-service:",
      err.message
    );
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = authMiddleware;
