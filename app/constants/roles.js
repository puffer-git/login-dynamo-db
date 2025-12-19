/**
 * Valid user roles in hierarchy (lowest to highest)
 */
const ROLES = {
  USER: "user",
  AGENT: "agent",
  MASTER: "master",
  SUPER_ADMIN: "super_admin",
};

/**
 * Role hierarchy for permission checking
 */
const ROLE_HIERARCHY = {
  [ROLES.USER]: 1,
  [ROLES.AGENT]: 2,
  [ROLES.MASTER]: 3,
  [ROLES.SUPER_ADMIN]: 4,
};

module.exports = {
  ROLES,
  ROLE_HIERARCHY,
};

