const BaseModel = require("./BaseModel");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");

const { ROLES } = require("../constants/roles");
const { userTable } = require("../constants/tables");

/**
 * User Model for DynamoDB operations
 * Handles user-specific database operations including password hashing
 * 
 * This is part of the Model layer in MVC architecture.
 */
class UserModel extends BaseModel {
  constructor() {
    super(userTable.name, userTable.partitionKey);
  }

  /**
   * Create a new user with hashed password
   */
  async createUser(userData) {
    const { email, password, player_name, role, ...otherData } = userData;

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const userRole = role && ROLES.includes(role) ? role : ROLES.USER;

    // Normalize player_name (trim and ensure uniqueness)
    const normalizedPlayerName = player_name ? player_name.trim() : null;

    const user = {
      id: uuidv4(),
      email: email ? email.toLowerCase().trim() : null,
      player_name: normalizedPlayerName,
      password: hashedPassword,
      role: userRole,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...otherData,
    };

    return await this.create(user);
  }

  /**
   * Find user by email
   */
  async findByEmail(email) {
    const users = await this.queryByAttribute("email", email.toLowerCase().trim());
    return users.length > 0 ? users[0] : null;
  }

  /**
   * Find user by player_name
   */
  async findByPlayerName(player_name) {
    const users = await this.queryByAttribute("player_name", player_name.trim());
    return users.length > 0 ? users[0] : null;
  }

  /**
   * Find user by email or player_name
   */
  async findByEmailOrPlayerName(identifier) {
    if (!identifier) return null;

    const trimmedIdentifier = identifier.trim();

    // Try email first (case-insensitive)
    const userByEmail = await this.findByEmail(trimmedIdentifier);
    if (userByEmail) return userByEmail;

    // Try player_name (case-sensitive)
    const userByPlayerName = await this.findByPlayerName(trimmedIdentifier);
    if (userByPlayerName) return userByPlayerName;

    return null;
  }

  /**
   * Verify user password
   */
  async verifyPassword(user, password) {
    return await bcrypt.compare(password, user.password);
  }

  /**
   * Update user password
   */
  async updatePassword(userId, newPassword) {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    return await this.update(userId, {
      password: hashedPassword,
      updatedAt: new Date().toISOString(),
    });
  }

  /**
   * Get user by ID (excluding password)
   */
  async getUserById(id) {
    const user = await this.getById(id);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  }
}

// Export both class and singleton instance
exports.UserModel = UserModel;
exports.userModel = new UserModel();

