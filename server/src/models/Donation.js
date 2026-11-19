const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Donor is required']
    },
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      required: [true, 'Request reference is required']
    },
    date: {
      type: Date,
      default: Date.now,
      required: true
    },
    units: {
      type: Number,
      default: 1,
      min: [1, 'Donation must be at least 1 unit'],
      max: [5, 'Single donation cannot exceed 5 units']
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

donationSchema.index({ donor: 1, date: -1 });
donationSchema.index({ request: 1 });

const Donation = mongoose.model('Donation', donationSchema);
module.exports = Donation;
