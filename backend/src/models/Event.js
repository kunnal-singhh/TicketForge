const mongoose = require('mongoose');

const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'];

const eventSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    eventCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: EVENT_CATEGORIES,
      required: true,
      lowercase: true,
      trim: true,
    },
    dateTime: {
      type: Date,
      required: true,
      index: true,
    },
    ticketPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    seatsAvailable: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'seatsAvailable must be a whole number',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ tenantId: 1, eventCode: 1 }, { unique: true });
eventSchema.index({ tenantId: 1, category: 1, dateTime: 1 });
eventSchema.index({ tenantId: 1, ticketPrice: 1, dateTime: 1 });
eventSchema.index({ name: 'text', venue: 'text' });

const Event = mongoose.model('Event', eventSchema);

module.exports = { Event, EVENT_CATEGORIES };
