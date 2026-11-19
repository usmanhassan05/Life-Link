const express = require('express');
const { body, query } = require('express-validator');
const {
  createRequest,
  getRequests,
  getRequestById,
  closeRequest,
  fulfillRequest,
  getMyRequests
} = require('../controllers/requestController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validator');
const { VALID_BLOOD_GROUPS } = require('../utils/bloodCompatibility');

const router = express.Router();

/**
 * @route   POST /api/requests
 * @desc    Create a new emergency blood request
 * @access  Private (requester, donor, admin)
 */
router.post(
  '/',
  authenticate,
  [
    body('patientName').trim().notEmpty().withMessage('Patient name is required'),
    body('bloodGroup')
      .trim()
      .notEmpty()
      .withMessage('Blood group is required')
      .isIn(VALID_BLOOD_GROUPS)
      .withMessage(`Blood group must be one of: ${VALID_BLOOD_GROUPS.join(', ')}`),
    body('unitsNeeded')
      .notEmpty()
      .withMessage('Units needed is required')
      .isInt({ min: 1, max: 20 })
      .withMessage('Units needed must be between 1 and 20'),
    body('hospital').trim().notEmpty().withMessage('Hospital name is required'),
    body('city').trim().notEmpty().withMessage('City is required'),
    body('neededBy').notEmpty().withMessage('Needed by date is required').isISO8601().toDate(),
    body('urgency').optional().isIn(['normal', 'urgent', 'critical']),
    validate
  ],
  createRequest
);

/**
 * @route   GET /api/requests/mine
 * @desc    Get current user's blood requests
 * @access  Private
 */
router.get('/mine', authenticate, getMyRequests);

/**
 * @route   GET /api/requests
 * @desc    List blood requests with filters & pagination
 * @access  Public
 */
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
    validate
  ],
  getRequests
);

/**
 * @route   GET /api/requests/:id
 * @desc    Get request details by ID
 * @access  Public (optionalAuth to attach user status)
 */
router.get('/:id', optionalAuth, getRequestById);

/**
 * @route   PATCH /api/requests/:id/close
 * @desc    Close blood request
 * @access  Private
 */
router.patch('/:id/close', authenticate, closeRequest);

/**
 * @route   PATCH /api/requests/:id/fulfill
 * @desc    Mark request fulfilled and record donation
 * @access  Private
 */
router.patch(
  '/:id/fulfill',
  authenticate,
  [
    body('donorId').optional().isMongoId().withMessage('Valid donor ID is required'),
    body('units').optional().isInt({ min: 1, max: 5 }),
    validate
  ],
  fulfillRequest
);

module.exports = router;
