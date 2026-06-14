const mongoose = require('mongoose');

const logSchema = new mongoose.Schema(
  {
    level: {
      type: String,
      enum: ['INFO', 'WARN', 'ERROR', 'DEBUG'],
      required: true,
      index: true, // Filter queries by level
    },
    service: {
      type: String,
      required: true,
      index: true, // Filter/search queries by service
    },
    message: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true, // Range queries use this — most critical index
    },
  },
  { timestamps: false }
);

// Compound index: most common query pattern is "latest logs by time"
logSchema.index({ timestamp: -1 });

// Compound index for range + level filter queries
logSchema.index({ timestamp: -1, level: 1 });

// Compound index for range + service filter queries
logSchema.index({ timestamp: -1, service: 1 });

module.exports = mongoose.model('Log', logSchema);