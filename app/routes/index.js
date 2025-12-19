const express = require("express");
const router = express.Router();

// Import route modules
const authRoutes = require("./auth");

// Register routes
router.use("/auth", authRoutes);

module.exports = router;

