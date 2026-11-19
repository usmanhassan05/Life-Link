const Response = require('../models/Response');
const Request = require('../models/Request');
const User = require('../models/User');
const { emitDonorAcceptedToRequester } = require('../sockets/socketHandler');
const { sendDonorAcceptedNotification } = require('../services/emailService');

/**
 * Accept a blood request (Donor)
 * POST /api/responses/:requestId/accept
 */
const acceptRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const donorId = req.user._id;

    // Check request existence
    const bloodRequest = await Request.findById(requestId).populate('requester', 'name email phone');
    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found.'
      });
    }

    if (bloodRequest.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: `Cannot respond. Request is already ${bloodRequest.status}.`
      });
    }

    // Donor cannot respond to their own request
    if (bloodRequest.requester._id.toString() === donorId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot respond to your own blood request.'
      });
    }

    // Upsert or create response
    let response = await Response.findOne({ request: requestId, donor: donorId });
    if (response) {
      response.status = 'accepted';
      response.respondedAt = new Date();
      await response.save();
    } else {
      response = await Response.create({
        request: requestId,
        donor: donorId,
        status: 'accepted',
        respondedAt: new Date()
      });
    }

    // Fetch full donor details
    const donor = await User.findById(donorId);

    // 1. Emit real-time Socket.io event to requester (with donor phone revealed)
    emitDonorAcceptedToRequester(bloodRequest.requester._id.toString(), {
      requestId: bloodRequest._id,
      patientName: bloodRequest.patientName,
      donor: {
        _id: donor._id,
        name: donor.name,
        phone: donor.phone, // REVEALED ON ACCEPT
        bloodGroup: donor.bloodGroup,
        city: donor.city
      },
      respondedAt: response.respondedAt
    });

    // 2. Dispatch email notification to requester
    sendDonorAcceptedNotification({
      requesterEmail: bloodRequest.requester.email,
      requesterName: bloodRequest.requester.name,
      donorName: donor.name,
      donorPhone: donor.phone,
      donorBloodGroup: donor.bloodGroup,
      patientName: bloodRequest.patientName,
      hospital: bloodRequest.hospital
    }).catch((err) => {
      console.error('[Email Notification Error]:', err.message);
    });

    res.status(200).json({
      success: true,
      message: 'You have accepted this blood request. The requester has been notified with your contact details.',
      response
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Decline a blood request (Donor)
 * POST /api/responses/:requestId/decline
 */
const declineRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const donorId = req.user._id;

    let response = await Response.findOne({ request: requestId, donor: donorId });
    if (response) {
      response.status = 'declined';
      response.respondedAt = new Date();
      await response.save();
    } else {
      response = await Response.create({
        request: requestId,
        donor: donorId,
        status: 'declined',
        respondedAt: new Date()
      });
    }

    res.status(200).json({
      success: true,
      message: 'You have declined this blood request.',
      response
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current donor's responses
 * GET /api/responses/mine
 */
const getMyResponses = async (req, res, next) => {
  try {
    const responses = await Response.find({ donor: req.user._id })
      .populate({
        path: 'request',
        populate: {
          path: 'requester',
          select: 'name email phone'
        }
      })
      .sort({ respondedAt: -1 });

    res.status(200).json({
      success: true,
      data: responses
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get responses for a specific request (Requester only - phone revealed ONLY on accept)
 * GET /api/responses/by-request/:requestId
 */
const getResponsesByRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;

    const bloodRequest = await Request.findById(requestId);
    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Request not found.'
      });
    }

    const isOwner = bloodRequest.requester.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the request creator or admin can view responses to this request.'
      });
    }

    // Find responses with donor details
    const responses = await Response.find({ request: requestId })
      .populate('donor', 'name email phone bloodGroup city lastDonationDate isAvailable')
      .sort({ respondedAt: -1 })
      .lean();

    // Mask phone number for any response that is NOT 'accepted'
    const formatted = responses.map((r) => {
      const donor = { ...r.donor };
      if (r.status !== 'accepted') {
        delete donor.phone; // Hidden until accepted
      }
      return {
        ...r,
        donor
      };
    });

    res.status(200).json({
      success: true,
      data: formatted
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  acceptRequest,
  declineRequest,
  getMyResponses,
  getResponsesByRequest
};
