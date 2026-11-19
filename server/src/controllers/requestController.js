const Request = require('../models/Request');
const Response = require('../models/Response');
const Donation = require('../models/Donation');
const User = require('../models/User');
const { findEligibleDonors } = require('../services/matchingService');
const { sendEmergencyAlertEmail } = require('../services/emailService');
const { emitEmergencyAlertToDonors, emitRequestStatusChange } = require('../sockets/socketHandler');
const { VALID_BLOOD_GROUPS } = require('../utils/bloodCompatibility');

/**
 * Create a new Emergency Blood Request
 * POST /api/requests
 */
const createRequest = async (req, res, next) => {
  try {
    const {
      patientName,
      bloodGroup,
      unitsNeeded,
      hospital,
      city,
      coordinates, // [lng, lat]
      urgency = 'urgent',
      neededBy,
      note = ''
    } = req.body;

    // Validate coordinates
    const coords = Array.isArray(coordinates) && coordinates.length === 2
      ? [Number(coordinates[0]), Number(coordinates[1])]
      : [0, 0];

    const bloodRequest = new Request({
      requester: req.user._id,
      patientName: patientName.trim(),
      bloodGroup,
      unitsNeeded: Number(unitsNeeded),
      hospital: hospital.trim(),
      city: city.trim(),
      location: {
        type: 'Point',
        coordinates: coords
      },
      urgency,
      neededBy: new Date(neededBy),
      note: note.trim()
    });

    await bloodRequest.save();

    // Populate requester details
    await bloodRequest.populate('requester', 'name email phone');

    // Asynchronously find matching eligible donors and dispatch alerts
    // We execute this asynchronously so the requester gets immediate API response
    (async () => {
      try {
        const eligibleDonors = await findEligibleDonors(bloodRequest, 50000); // 50km radius
        console.log(`[Matching Engine]: Found ${eligibleDonors.length} eligible donors for Request ${bloodRequest._id} (${bloodRequest.bloodGroup} in ${bloodRequest.city})`);

        if (eligibleDonors.length > 0) {
          const donorIds = eligibleDonors.map((d) => d._id.toString());

          // 1. Send real-time Socket.io alert to matched donors
          emitEmergencyAlertToDonors(donorIds, {
            requestId: bloodRequest._id,
            patientName: bloodRequest.patientName,
            bloodGroup: bloodRequest.bloodGroup,
            unitsNeeded: bloodRequest.unitsNeeded,
            hospital: bloodRequest.hospital,
            city: bloodRequest.city,
            urgency: bloodRequest.urgency,
            neededBy: bloodRequest.neededBy,
            createdAt: bloodRequest.createdAt
          });

          // 2. Dispatch Email alerts via Nodemailer
          for (const donor of eligibleDonors) {
            sendEmergencyAlertEmail({
              donorEmail: donor.email,
              donorName: donor.name,
              patientName: bloodRequest.patientName,
              bloodGroup: bloodRequest.bloodGroup,
              unitsNeeded: bloodRequest.unitsNeeded,
              hospital: bloodRequest.hospital,
              city: bloodRequest.city,
              urgency: bloodRequest.urgency,
              requestId: bloodRequest._id
            }).catch((err) => {
              console.error(`[Email Error] Failed sending to ${donor.email}:`, err.message);
            });
          }
        }
      } catch (matchErr) {
        console.error('[Async Donor Matching Error]:', matchErr.message);
      }
    })();

    res.status(201).json({
      success: true,
      message: 'Blood request created successfully. Eligible donors are being notified in real-time.',
      request: bloodRequest
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all blood requests with filters & pagination
 * GET /api/requests
 */
const getRequests = async (req, res, next) => {
  try {
    const {
      bloodGroup,
      urgency,
      status = 'open',
      city,
      page = 1,
      limit = 12
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (bloodGroup && VALID_BLOOD_GROUPS.includes(bloodGroup)) {
      query.bloodGroup = bloodGroup;
    }

    if (urgency && ['normal', 'urgent', 'critical'].includes(urgency)) {
      query.urgency = urgency;
    }

    if (city && city.trim() !== '') {
      query.city = new RegExp(city.trim(), 'i');
    }

    const [requests, total] = await Promise.all([
      Request.find(query)
        .populate('requester', 'name city')
        .sort({ urgency: -1, createdAt: -1 })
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
 * Get single request details by ID
 * GET /api/requests/:id
 */
const getRequestById = async (req, res, next) => {
  try {
    const bloodRequest = await Request.findById(req.params.id)
      .populate('requester', 'name email city');

    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found.'
      });
    }

    // Responses count
    const [acceptedCount, totalResponses] = await Promise.all([
      Response.countDocuments({ request: bloodRequest._id, status: 'accepted' }),
      Response.countDocuments({ request: bloodRequest._id })
    ]);

    // Check if current user has already responded (if authenticated)
    let myResponse = null;
    if (req.user) {
      myResponse = await Response.findOne({
        request: bloodRequest._id,
        donor: req.user._id
      });
    }

    res.status(200).json({
      success: true,
      request: bloodRequest,
      stats: {
        acceptedCount,
        totalResponses
      },
      myResponse: myResponse ? myResponse.status : null
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Close blood request
 * PATCH /api/requests/:id/close
 */
const closeRequest = async (req, res, next) => {
  try {
    const bloodRequest = await Request.findById(req.params.id);

    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found.'
      });
    }

    // Only owner or admin can close
    const isOwner = bloodRequest.requester.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to close this request.'
      });
    }

    bloodRequest.status = 'closed';
    await bloodRequest.save();

    emitRequestStatusChange(bloodRequest._id.toString(), { status: 'closed' });

    res.status(200).json({
      success: true,
      message: 'Request closed successfully.',
      request: bloodRequest
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark blood request fulfilled and record donation
 * PATCH /api/requests/:id/fulfill
 */
const fulfillRequest = async (req, res, next) => {
  try {
    const { donorId, units = 1 } = req.body;
    const bloodRequest = await Request.findById(req.params.id);

    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found.'
      });
    }

    const isOwner = bloodRequest.requester.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the request creator or admin can mark it as fulfilled.'
      });
    }

    bloodRequest.status = 'fulfilled';
    await bloodRequest.save();

    // If specific donor given, record donation and update donor's lastDonationDate
    if (donorId) {
      await Donation.create({
        donor: donorId,
        request: bloodRequest._id,
        date: new Date(),
        units: Number(units)
      });

      // Update donor's lastDonationDate
      await User.findByIdAndUpdate(donorId, {
        lastDonationDate: new Date()
      });
    }

    emitRequestStatusChange(bloodRequest._id.toString(), { status: 'fulfilled' });

    res.status(200).json({
      success: true,
      message: 'Request marked as fulfilled and donation recorded.',
      request: bloodRequest
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user's created requests
 * GET /api/requests/mine
 */
const getMyRequests = async (req, res, next) => {
  try {
    const requests = await Request.find({ requester: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    // Enrich with accepted responses count
    const enriched = await Promise.all(
      requests.map(async (r) => {
        const acceptedCount = await Response.countDocuments({
          request: r._id,
          status: 'accepted'
        });
        return {
          ...r,
          acceptedCount
        };
      })
    );

    res.status(200).json({
      success: true,
      data: enriched
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getRequests,
  getRequestById,
  closeRequest,
  fulfillRequest,
  getMyRequests
};
