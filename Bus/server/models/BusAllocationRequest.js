const mongoose = require('mongoose');

const busAllocationRequestSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  stopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stop',
    required: true
  },
  suggestedBusId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus'
  },
  approvedBusId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus'
  },
  seatNumber: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'warden_approved', 'approved', 'rejected', 'warden_rejected'],
    default: 'pending'
  },
  wardenApproved: {
    type: Boolean,
    default: false
  },
  wardenApprovedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  wardenApprovedAt: {
    type: Date
  },
  wardenRemarks: {
    type: String
  },
  requestedAt: {
    type: Date,
    default: Date.now
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  processedAt: {
    type: Date
  },
  remarks: {
    type: String
  },
  priority: {
    type: String,
    enum: ['day_scholar', 'hostel'],
    default: 'day_scholar'
  }
}, {
  timestamps: true
});

// Index for faster queries
busAllocationRequestSchema.index({ studentId: 1, status: 1 });

module.exports = mongoose.model('BusAllocationRequest', busAllocationRequestSchema);
