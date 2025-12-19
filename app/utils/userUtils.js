const jwt = require("jsonwebtoken");
const { ROLES } = require("../constants/roles");

/**
 * User utility functions.
 *
 * Utility functions for shaping and sanitizing user objects.
 */

/**
 * Generate JWT token for user with role
 * 
 * @param {string} userId - User ID
 * @param {string} role - User role (user, agent, master, super_admin)
 * @returns {string} JWT token
 */
function generateToken(userId, role=ROLES.USER) {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET || "your-secret-key-change-in-production",
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

/**
 * Shape the raw user record into a response-safe object.
 * Removes sensitive fields like password.
 */
function toUserResponse(user) {
  if (!user) return null;

  return {
    role: user.role,
    player_name: user.player_name,
    email: user.email,
    name: user.name,
  };
}

module.exports = {
  generateToken,
  toUserResponse,
};

