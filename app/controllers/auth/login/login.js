const { userModel } = require("../../../db");
const { generateToken, toUserResponse } = require("../../../utils/userUtils");

/**
 * POST /auth/login
 * Body: { identifier (email or player_name), password }
 */
const login = async (req, res) => {
  try {
    const { identifier, email, player_name, password } = req.body;

    // Support both new format (identifier) and legacy format (email/player_name)
    const loginIdentifier = identifier || email || player_name;

    // Find user by email or player_name
    const user = await userModel.findByEmailOrPlayerName(loginIdentifier);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Verify password
    const isPasswordValid = await userModel.verifyPassword(user, password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate token
    const token = generateToken(user.id, user.role);

    // Shape user for response
    const userResponse = toUserResponse(user);

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: userResponse,
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = { login };

