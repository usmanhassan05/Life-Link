const User = require('../models/User');
const { getCompatibleDonors } = require('../utils/bloodCompatibility');

/**
 * Find eligible donors matching a blood request
 * @param {object} request - The blood request document
 * @param {number} radiusMeters - Proximity radius in meters (default 50km)
 * @returns {Promise<Array>} List of eligible donor documents
 */
const findEligibleDonors = async (request, radiusMeters = 50000) => {
  try {
    const compatibleGroups = getCompatibleDonors(request.bloodGroup);
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

    // Base eligibility filter
    const baseFilter = {
      role: 'donor',
      isAvailable: true,
      isBlocked: false,
      bloodGroup: { $in: compatibleGroups },
      $or: [
        { lastDonationDate: null },
        { lastDonationDate: { $lte: ninetyDaysAgo } }
      ]
    };

    // Geo query if coordinates are available
    if (
      request.location &&
      Array.isArray(request.location.coordinates) &&
      request.location.coordinates.length === 2
    ) {
      const [lng, lat] = request.location.coordinates;

      // 1. First attempt: search via $near within radius
      const geoQuery = {
        ...baseFilter,
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [lng, lat]
            },
            $maxDistance: radiusMeters
          }
        }
      };

      const geoDonors = await User.find(geoQuery)
        .select('-passwordHash')
        .limit(50);

      if (geoDonors && geoDonors.length > 0) {
        return geoDonors;
      }
    }

    // 2. Fallback attempt: Match by same city if geo query returns 0 or coords not given
    const cityQuery = {
      ...baseFilter,
      city: new RegExp(`^${request.city.trim()}$`, 'i')
    };

    const cityDonors = await User.find(cityQuery)
      .select('-passwordHash')
      .limit(50);

    return cityDonors;
  } catch (error) {
    console.error('[MatchingService Error]:', error.message);
    // Return empty array on query failure instead of crashing request creation
    return [];
  }
};

module.exports = {
  findEligibleDonors
};
