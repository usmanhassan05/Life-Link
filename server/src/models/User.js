const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { VALID_BLOOD_GROUPS } = require('../utils/bloodCompatibility');

const pointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      validate: {
        validator: function (coords) {
          if (!Array.isArray(coords) || coords.length !== 2) return false;
          const [lng, lat] = coords;
          return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
        },
        message: 'Coordinates must be valid [longitude, latitude]'
      }
    }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false // Excluded by default in queries for security
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true
    },
    role: {
      type: String,
      enum: {
        values: ['donor', 'requester', 'admin'],
        message: '{VALUE} is not a valid role'
      },
      default: 'donor'
    },
    bloodGroup: {
      type: String,
      enum: {
        values: VALID_BLOOD_GROUPS,
        message: '{VALUE} is not a valid blood group'
      },
      required: function () {
        return this.role === 'donor';
      }
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    location: {
      type: pointSchema,
      required: [true, 'Location coordinates [lng, lat] are required']
    },
    isAvailable: {
      type: Boolean,
      default: true
    },
    lastDonationDate: {
      type: Date,
      default: null
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    isBlocked: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Indexes
userSchema.index({ location: '2dsphere' });
userSchema.index({ bloodGroup: 1, city: 1 });
userSchema.index({ role: 1, isAvailable: 1, isBlocked: 1 });

// Password comparison method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Check if donor is eligible to donate (90 days cooldown & isAvailable)
userSchema.methods.isEligibleToDonate = function () {
  if (this.role !== 'donor' || !this.isAvailable || this.isBlocked) {
    return false;
  }
  if (!this.lastDonationDate) {
    return true;
  }
  const ninetyDaysInMillis = 90 * 24 * 60 * 60 * 1000;
  return Date.now() - new Date(this.lastDonationDate).getTime() >= ninetyDaysInMillis;
};

// Pre-save hook for password hashing if modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  next();
});

const User = mongoose.model('User', userSchema);
module.exports = User;
