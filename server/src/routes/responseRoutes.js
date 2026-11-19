const express = require('express');
const {
  acceptRequest,
  declineRequest,
  getMyResponses,
  getResponsesByRequest
} = require('../controllers/responseController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/responses/mine
 * @desc    Get logged in donor's responses
 * @access  Private
 */
router.get('/mine', authenticate, getMyResponses);

/**
 * @route   GET /api/responses/by-request/:requestId
 * @desc    Get all responses for a request (requester/admin only)
 * @access  Private
 */
router.get('/by-request/:requestId', authenticate, getResponsesByRequest);

/**
 * @route   POST /api/responses/:requestId/accept
 * @desc    Accept blood request (donor)
 * @access  Private
 */
router.post('/:requestId/accept', authenticate, acceptRequest);

/**
 * @route   POST /api/responses/:requestId/decline
 * @desc    Decline blood request (donor)
 * @access  Private
 */
router.post('/:requestId/decline', authenticate, declineRequest);

module.exports = router;
