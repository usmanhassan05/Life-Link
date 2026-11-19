const mongoose = require('mongoose');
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

const requestSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester is required']
    },
    patientName: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true
    },
    bloodGroup: {
      type: String,
      required: [true, 'Blood group is required'],
      enum: {
        values: VALID_BLOOD_GROUPS,
        message: '{VALUE} is not a valid blood group'
      }
    },
    unitsNeeded: {
      type: Number,
      required: [true, 'Units needed is required'],
      min: [1, 'Must request at least 1 unit'],
      max: [20, 'Cannot request more than 20 units in one ticket']
    },
    hospital: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    location: {
      type: pointSchema,
      required: [true, 'Hospital location coordinates [lng, lat] are required']
    },
    urgency: {
      type: String,
      enum: {
        values: ['normal', 'urgent', 'critical'],
        message: '{VALUE} is not a valid urgency level'
      },
      default: 'urgent'
    },
    neededBy: {
      type: Date,
      required: [true, 'Date needed by is required']
    },
    note: {
      type: String,
      maxlength: [500, 'Note cannot exceed 500 characters'],
      default: ''
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'fulfilled', 'closed', 'expired'],
        message: '{VALUE} is not a valid status'
      },
      default: 'open'
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Indexes
requestSchema.index({ location: '2dsphere' });
requestSchema.index({ status: 1, bloodGroup: 1, urgency: 1 });
requestSchema.index({ requester: 1, createdAt: -1 });

const Request = mongoose.model('Request', requestSchema);
module.exports = Request;
