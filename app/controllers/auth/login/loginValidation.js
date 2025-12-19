/**
 * Login validation middleware
 * Validates request body for user login
 */
const loginValidation = (req, res, next) => {
  const { identifier, email, player_name, password } = req.body;

  // Support both new format (identifier) and legacy format (email/player_name)
  const loginIdentifier = identifier || email || player_name;

  // Check required fields
  if (!loginIdentifier || !password) {
    return res.status(400).json({
      success: false,
      message: "Identifier (email or player_name) and password are required",
    });
  }

  // If all validations pass, continue to next middleware
  next();
};

module.exports = { loginValidation };

