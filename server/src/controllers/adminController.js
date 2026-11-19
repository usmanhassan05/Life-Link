const User = require('../models/User');
const Request = require('../models/Request');
const Response = require('../models/Response');
const Donation = require('../models/Donation');

/**
 * Get all users with filters & pagination
 * GET /api/admin/users
 */
const getUsers = async (req, res, next) => {
  try {
    const { role, search, isBlocked, page = 1, limit = 15 } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const query = {};

    if (role && ['donor', 'requester', 'admin'].includes(role)) {
      query.role = role;
    }

    if (isBlocked !== undefined) {
      query.isBlocked = isBlocked === 'true';
    }

    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }, { city: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle block / unblock a user
 * PATCH /api/admin/users/:id/block
 */
const toggleBlockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    // Protect super admin account from accidental self-block
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot block your own admin account.'
      });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User account has been ${user.isBlocked ? 'blocked' : 'unblocked'}.`,
      isBlocked: user.isBlocked
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a user
 * DELETE /api/admin/users/:id
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account.'
      });
    }

    // Cascade cleanups
    await Promise.all([
      User.findByIdAndDelete(req.params.id),
      Request.deleteMany({ requester: req.params.id }),
      Response.deleteMany({ donor: req.params.id }),
      Donation.deleteMany({ donor: req.params.id })
    ]);

    res.status(200).json({
      success: true,
      message: 'User and associated records removed successfully.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all requests for Admin
 * GET /api/admin/requests
 */
const getAllRequests = async (req, res, next) => {
  try {
    const { status, urgency, page = 1, limit = 15 } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (status) query.status = status;
    if (urgency) query.urgency = urgency;

    const [requests, total] = await Promise.all([
      Request.find(query)
        .populate('requester', 'name email phone city')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Request.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: requests,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get summary operational reports
 * GET /api/admin/reports
 */
const getReports = async (req, res, next) => {
  try {
    const [criticalRequests, recentDonations, activeResponses] = await Promise.all([
      Request.find({ urgency: 'critical', status: 'open' })
        .populate('requester', 'name city phone')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Donation.find()
        .populate('donor', 'name bloodGroup city')
        .populate('request', 'patientName hospital city')
        .sort({ date: -1 })
        .limit(10)
        .lean(),
      Response.find({ status: 'accepted' })
        .populate('donor', 'name bloodGroup city')
        .populate('request', 'patientName hospital urgency')
        .sort({ respondedAt: -1 })
        .limit(10)
        .lean()
    ]);

    res.status(200).json({
      success: true,
      data: {
        criticalRequests,
        recentDonations,
        activeResponses
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get platform analytics & metrics
 * GET /api/admin/stats
 */
const getStats = async (req, res, next) => {
  try {
    // 1. High-level totals
    const [
      totalDonors,
      availableDonors,
      totalRequesters,
      totalRequests,
      fulfilledRequests,
      openRequests,
      totalDonations
    ] = await Promise.all([
      User.countDocuments({ role: 'donor' }),
      User.countDocuments({ role: 'donor', isAvailable: true, isBlocked: false }),
      User.countDocuments({ role: 'requester' }),
      Request.countDocuments(),
      Request.countDocuments({ status: 'fulfilled' }),
      Request.countDocuments({ status: 'open' }),
      Donation.countDocuments()
    ]);

    // 2. Blood Group Distribution among Donors
    const bloodGroupDistribution = await User.aggregate([
      { $match: { role: 'donor', bloodGroup: { $ne: null } } },
      { $group: { _id: '$bloodGroup', count: { $sum: 1 } } },
      { $project: { bloodGroup: '$_id', count: 1, _id: 0 } },
      { $sort: { bloodGroup: 1 } }
    ]);

    // 3. Requests Per Month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const requestsPerMonth = await Request.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          total: { $sum: 1 },
          fulfilled: {
            $sum: { $cond: [{ $eq: ['$status', 'fulfilled'] }, 1, 0] }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      },
      {
        $project: {
          month: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: [
                  { $lt: ['$_id.month', 10] },
                  { $concat: ['0', { $toString: '$_id.month' }] },
                  { $toString: '$_id.month' }
                ]
              }
            ]
          },
          total: 1,
          fulfilled: 1,
          _id: 0
        }
      }
    ]);

    // 4. Urgency breakdown
    const urgencyDistribution = await Request.aggregate([
      { $group: { _id: '$urgency', count: { $sum: 1 } } },
      { $project: { urgency: '$_id', count: 1, _id: 0 } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totals: {
          totalDonors,
          availableDonors,
          totalRequesters,
          totalRequests,
          fulfilledRequests,
          openRequests,
          totalDonations,
          fulfillmentRate: totalRequests > 0 ? Math.round((fulfilledRequests / totalRequests) * 100) : 0
        },
        bloodGroupDistribution,
        requestsPerMonth,
        urgencyDistribution
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  toggleBlockUser,
  deleteUser,
  getAllRequests,
  getReports,
  getStats
};
