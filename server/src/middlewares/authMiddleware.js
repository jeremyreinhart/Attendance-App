import pool from "../config/db.js";
import { verifyToken } from "../utils/jwt.js";

export const protectedRoute = async (req, res, next) => {
  try {
    let token;

    token = req.cookies.jwt;

    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({ message: "Not authorized, invalid token" });
    }

    const result = await pool.query(
      "SELECT id, nip, username, email, role, department, position, phone, schedule_id, default_site_id, is_active FROM users WHERE id = $1",
      [decoded.id],
    );
    const user = result.rows[0];

    if (!user) {
      return res
        .status(401)
        .json({ message: "Not authorized, user not found" });
    }

    if (!user.is_active) {
      return res
        .status(403)
        .json({ message: "Account is inactive, contact HR" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action",
      });
    }
    next();
  };
};
