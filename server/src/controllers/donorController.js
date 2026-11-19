const User = require('../models/User');
const { getCompatibleDonors, VALID_BLOOD_GROUPS } = require('../utils/bloodCompatibility');

/**
 * Search Donors with filters (blood group, city, geo-radius, availability) & pagination
 * GET /api/donors/search
 */
const searchDonors = async (req, res, next) => {
  try {
    const {
      bloodGroup,
      city,
      lat,
      lng,
      radius = 50, // in kilometers
      isAvailable,
      page = 1,
      limit = 12,
      compatibleOnly = 'false'
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const query = {
      role: 'donor',
      isBlocked: false
    };

    // Availability filter
    if (isAvailable !== undefined) {
      query.isAvailable = isAvailable === 'true';
    }

    // Blood group filter (direct or compatible)
    if (bloodGroup && VALID_BLOOD_GROUPS.includes(bloodGroup.trim())) {
      const cleanGroup = bloodGroup.trim();
      if (compatibleOnly === 'true') {
        // Find donors compatible with this recipient blood group
        query.bloodGroup = { $in: getCompatibleDonors(cleanGroup) };
      } else {
        query.bloodGroup = cleanGroup;
      }
    }

    // City filter
    if (city && city.trim() !== '') {
      query.city = new RegExp(city.trim(), 'i');
    }

    // Geo-spatial radius filter using $near if coordinates supplied
    if (lat && lng && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng))) {
      const radiusMeters = parseFloat(radius) * 1000;
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radiusMeters
        }
      };
    }

    // Run query with pagination - EXCLUDE phone number for privacy
    const [donors, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash -phone') // Phone hidden in public search!
        .skip(query.location ? 0 : skip) // Note: $near handles sorting by distance automatically
        .limit(limitNum)
        .lean(),
      User.countDocuments(query.location ? { ...query, location: undefined } : query)
    ]);

    // Check 90 days eligibility on each donor
    const ninetyDaysAgo = Date.now() - 90 * 24 * 60 * 60 * 1000;
    const enrichedDonors = donors.map((donor) => ({
      ...donor,
      isEligible: donor.isAvailable && (!donor.lastDonationDate || new Date(donor.lastDonationDate).getTime() <= ninetyDaysAgo)
    }));

    res.status(200).json({
      success: true,
      data: enrichedDonors,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: total || enrichedDonors.length,
        pages: Math.ceil((total || enrichedDonors.length) / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current donor's profile
 * GET /api/donors/profile
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found.'
      });
    }

    const ninetyDaysInMillis = 90 * 24 * 60 * 60 * 1000;
    let daysUntilNextDonation = 0;
    if (user.lastDonationDate) {
      const diffTime = Date.now() - new Date(user.lastDonationDate).getTime();
      if (diffTime < ninetyDaysInMillis) {
        daysUntilNextDonation = Math.ceil((ninetyDaysInMillis - diffTime) / (1000 * 60 * 60 * 24));
      }
    }

    res.status(200).json({
      success: true,
      profile: {
        ...user.toJSON(),
        isEligible: user.isEligibleToDonate(),
        daysUntilNextDonation
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update donor profile
 * PUT /api/donors/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, city, bloodGroup, coordinates, lastDonationDate } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (name) user.name = name.trim();
    if (phone) user.phone = phone.trim();
    if (city) user.city = city.trim();
    if (bloodGroup && VALID_BLOOD_GROUPS.includes(bloodGroup)) {
      user.bloodGroup = bloodGroup;
    }
    if (lastDonationDate !== undefined) {
      user.lastDonationDate = lastDonationDate ? new Date(lastDonationDate) : null;
    }
    if (Array.isArray(coordinates) && coordinates.length === 2) {
      user.location = {
        type: 'Point',
        coordinates: [Number(coordinates[0]), Number(coordinates[1])]
      };
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle Donor Availability
 * PATCH /api/donors/availability
 */
const toggleAvailability = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    // Toggle or set explicitly
    if (typeof req.body.isAvailable === 'boolean') {
      user.isAvailable = req.body.isAvailable;
    } else {
      user.isAvailable = !user.isAvailable;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: `Availability status set to ${user.isAvailable ? 'Available' : 'Unavailable'}.`,
      isAvailable: user.isAvailable
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  searchDonors,
  getProfile,
  updateProfile,
  toggleAvailability
};
