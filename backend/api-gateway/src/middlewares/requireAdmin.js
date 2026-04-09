// Middleware to allow only ADMIN users (based on req.user.role)

// backend/api-gateway/src/middlewares/requireAdmin.js

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const role = String(req.user.role || "").toUpperCase();
  if (role !== "ADMIN") {
    return res.status(403).json({ message: "Admin privileges required" });
  }

  return next();
}

module.exports = requireAdmin;

