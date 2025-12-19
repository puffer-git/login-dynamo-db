const jwt = require("jsonwebtoken");
const { userModel } = require("../db");
const { ROLES, ROLE_HIERARCHY } = require("../constants/roles");

/**
 * JWT Authentication Middleware
 * Verifies JWT token and attaches user to request object
 * This middleware only authenticates - it doesn't check roles
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "No token provided. Authorization header is required.",
      });
    }

    // Extract token from "Bearer <token>" format
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : authHeader;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key-change-in-production"
    );

    // Get user from database
    const user = await userModel.getUserById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found. Token is invalid.",
      });
    }

    // Ensure user has a role (default to 'user' if not set)
    if (!user.role) {
      user.role = ROLES.USER;
    }

    // Attach user to request object
    req.user = user;
    req.userId = decoded.userId;
    req.userRole = user.role;

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token has expired",
      });
    }

    console.error("Auth middleware error:", error);
    res.status(500).json({
      success: false,
      message: "Authentication error",
      error: error.message,
    });
  }
};

/**
 * Role-based authorization middleware
 * Checks if user has one of the required roles
 * Must be used after authenticate middleware
 * 
 * @param {string|string[]} allowedRoles - Single role or array of roles
 */
const authorize = (allowedRoles) => {
  return (req, res, next) => {
    // Ensure authenticate middleware was called first
    if (!req.user || !req.userRole) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Convert single role to array
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    // Check if user's role is in allowed roles
    if (!roles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions. Required role: " + roles.join(" or "),
        userRole: req.userRole,
      });
    }

    next();
  };
};

/**
 * Check if user has minimum role level
 * Must be used after authenticate middleware
 * 
 * @param {string} minimumRole - Minimum required role
 */
const requireMinimumRole = (minimumRole) => {
  return (req, res, next) => {
    // Ensure authenticate middleware was called first
    if (!req.user || !req.userRole) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const userRoleLevel = ROLE_HIERARCHY[req.userRole] || 0;
    const requiredRoleLevel = ROLE_HIERARCHY[minimumRole] || 0;

    if (userRoleLevel < requiredRoleLevel) {
      return res.status(403).json({
        success: false,
        message: `Insufficient permissions. Minimum required role: ${minimumRole}`,
        userRole: req.userRole,
      });
    }

    next();
  };
};

/**
 * Convenience middleware functions for specific roles
 */
const requireUser = authorize(ROLES.USER);
const requireAgent = authorize(ROLES.AGENT);
const requireMaster = authorize(ROLES.MASTER);
const requireSuperAdmin = authorize(ROLES.SUPER_ADMIN);

module.exports = {
  authenticate,
  authorize,
  requireMinimumRole,
  requireUser,
  requireAgent,
  requireMaster,
  requireSuperAdmin,
  ROLES,
};

