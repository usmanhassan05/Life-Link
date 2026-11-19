const express = require('express');
const {
  getUsers,
  toggleBlockUser,
  deleteUser,
  getAllRequests,
  getReports,
  getStats
} = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate, authorize('admin'));

/**
 * @route   GET /api/admin/stats
 * @desc    Get dashboard metrics, blood distribution, monthly trends
 */
router.get('/stats', getStats);

/**
 * @route   GET /api/admin/reports
 * @desc    Get operational reports (critical requests, live donations)
 */
router.get('/reports', getReports);

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with search and pagination
 */
router.get('/users', getUsers);

/**
 * @route   PATCH /api/admin/users/:id/block
 * @desc    Block or unblock a user
 */
router.patch('/users/:id/block', toggleBlockUser);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete user account and cascade clean records
 */
router.delete('/users/:id', deleteUser);

/**
 * @route   GET /api/admin/requests
 * @desc    Get all blood requests with filters
 */
router.get('/requests', getAllRequests);

module.exports = router;
