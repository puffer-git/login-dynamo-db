/**
 * Signup validation middleware
 * Validates request body for user signup
 */
const signupValidation = (req, res, next) => {
  const { player_name, email, password, name } = req.body;

  // Check required fields
  if (!player_name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Player name, email, and password are required",
    });
  }

  // Validate password length
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 6 characters long",
    });
  }

  // Validate player_name format (alphanumeric and underscore, 3-20 chars)
  const playerNameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  if (!playerNameRegex.test(player_name.trim())) {
    return res.status(400).json({
      success: false,
      message: "Player name must be 3-20 characters and contain only letters, numbers, and underscores",
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({
      success: false,
      message: "Invalid email format",
    });
  }

  // If all validations pass, continue to next middleware
  next();
};

module.exports = { signupValidation };

