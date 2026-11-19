const jwt = require('jsonwebtoken');

/**
 * Generate JWT token for an authenticated user
 * @param {string|object} userId 
 * @param {string} role 
 * @returns {string}
 */
const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET || 'lifelink_secret_fallback',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Verify JWT token
 * @param {string} token 
 * @returns {object}
 */
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET || 'lifelink_secret_fallback');
};

module.exports = {
  generateToken,
  verifyToken
};
