const jwt = require("jsonwebtoken");

function createAuthMiddleware(jwtSecret) {
  function auth(req, res, next) {
    const token = req.headers.authorization;
    if (!token) return res.status(401).json({ error: "Authorization required." });
    try {
      req.user = jwt.verify(token, jwtSecret);
      next();
    } catch (_error) {
      return res.status(401).json({ error: "Invalid token." });
    }
  }

  function authOptional(req, _res, next) {
    const token = req.headers.authorization;
    if (!token) {
      req.user = null;
      return next();
    }
    try {
      req.user = jwt.verify(token, jwtSecret);
    } catch (_error) {
      req.user = null;
    }
    next();
  }

  function adminOnly(req, res, next) {
    if (!req.user?.isAdmin) return res.status(403).json({ error: "Admin access required." });
    next();
  }

  return { auth, authOptional, adminOnly };
}

module.exports = { createAuthMiddleware };
