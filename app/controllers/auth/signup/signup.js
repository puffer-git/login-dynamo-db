const { userModel } = require("../../../db");
const { generateToken } = require("../../../utils/userUtils");

/**
 * POST /auth/signup
 * Body: { player_name, email, password, name? }
 */
const signup = async (req, res) => {
  try {
    const { player_name, email, password, name } = req.body;

    // Check if player_name already exists
    const existingPlayer = await userModel.findByPlayerName(player_name);
    if (existingPlayer) {
      return res.status(409).json({
        success: false,
        message: "Player name already taken",
      });
    }

    // Check if email already exists (if provided)
    if (email) {
      const existingUser = await userModel.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "User with this email already exists",
        });
      }
    }

    // Create user
    const user = await userModel.createUser({
      player_name: player_name.trim(),
      email: email || null,
      password,
      name: name || null,
    });

    // Generate token
    const token = generateToken(user.id, user.role);

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        token,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = { signup };

