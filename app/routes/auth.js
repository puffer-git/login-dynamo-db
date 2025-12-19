const express = require("express");
const router = express.Router();
const { signup } = require("../controllers/auth/signup/signup");
const { login } = require("../controllers/auth/login/login");
const { signupValidation } = require("../controllers/auth/signup/signupValidation");
const { loginValidation } = require("../controllers/auth/login/loginValidation");

/**
 * Auth routes
 * Delegates to auth controller
 */

// POST /auth/signup
// Body: { player_name, email, password, name? }
router.post("/signup", signupValidation, signup);

// POST /auth/login
// Body: { identifier (email or player_name), password }
router.post("/login", loginValidation, login);

module.exports = router;

