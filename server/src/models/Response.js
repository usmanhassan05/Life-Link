const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema(
  {
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      required: [true, 'Request reference is required']
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Donor reference is required']
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'accepted', 'declined'],
        message: '{VALUE} is not a valid response status'
      },
      default: 'pending'
    },
    respondedAt: {
      type: Date,
      default: Date.now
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

// Unique compound index: A donor can respond only once per request
responseSchema.index({ request: 1, donor: 1 }, { unique: true });
responseSchema.index({ donor: 1, status: 1 });
responseSchema.index({ request: 1, status: 1 });

const Response = mongoose.model('Response', responseSchema);
module.exports = Response;
