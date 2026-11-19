const User = require('../models/User');
const { generateToken } = require('../utils/tokens');

/**
 * Register a new User (Donor or Requester)
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      role = 'donor',
      bloodGroup,
      city,
      coordinates // [lng, lat]
    } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    // Role-based validation
    if (role === 'donor' && !bloodGroup) {
      return res.status(400).json({
        success: false,
        message: 'Blood group is required for donor registration.'
      });
    }

    // Default coordinates if not provided (e.g. [0, 0] or city center)
    const coords = Array.isArray(coordinates) && coordinates.length === 2
      ? [Number(coordinates[0]), Number(coordinates[1])]
      : [0, 0];

    // Create user
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: password, // Mongoose pre-save hook hashes this
      phone: phone.trim(),
      role: role === 'admin' ? 'donor' : role, // Admin cannot be self-registered
      bloodGroup: role === 'donor' ? bloodGroup : undefined,
      city: city.trim(),
      location: {
        type: 'Point',
        coordinates: coords
      },
      isAvailable: role === 'donor' ? true : false,
      isVerified: true
    });

    await user.save();

    // Generate JWT
    const token = generateToken(user._id, user.role);

    // Fetch user without passwordHash
    const safeUser = await User.findById(user._id);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: safeUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user including passwordHash
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials.'
      });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials.'
      });
    }

    // Check account status
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by administration.'
      });
    }

    // Generate JWT
    const token = generateToken(user._id, user.role);

    // Safe user
    const safeUser = await User.findById(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: safeUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current authenticated user
 * GET /api/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe
};
