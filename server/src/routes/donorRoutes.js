const express = require('express');
const { body, query } = require('express-validator');
const {
  searchDonors,
  getProfile,
  updateProfile,
  toggleAvailability
} = require('../controllers/donorController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validator');

const router = express.Router();

/**
 * @route   GET /api/donors/search
 * @desc    Search public donors by city, blood group, radius
 * @access  Public
 */
router.get(
  '/search',
  [
    query('radius').optional().isNumeric().withMessage('Radius must be a number'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    validate
  ],
  searchDonors
);

/**
 * @route   GET /api/donors/profile
 * @desc    Get logged in user profile (donor or requester)
 * @access  Private
 */
router.get('/profile', authenticate, getProfile);

/**
 * @route   PUT /api/donors/profile
 * @desc    Update profile
 * @access  Private
 */
router.put(
  '/profile',
  authenticate,
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }),
    body('phone').optional().trim().notEmpty(),
    body('city').optional().trim().notEmpty(),
    validate
  ],
  updateProfile
);

/**
 * @route   PATCH /api/donors/availability
 * @desc    Toggle donor availability status
 * @access  Private
 */
router.patch('/availability', authenticate, toggleAvailability);

module.exports = router;
