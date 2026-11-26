const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['student', 'driver', 'warden', 'admin'],
    required: true
  },
  phone: {
    type: String,
    trim: true
  },
  // Student specific fields
  rollNumber: {
    type: String,
    sparse: true,
    unique: true
  },
  isHostelStudent: {
    type: Boolean,
    default: false
  },
  busId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus'
  },
  stopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stop'
  },
  seatNumber: {
    type: String
  },
  hasApprovedGatePass: {
    type: Boolean,
    default: false
  },
  // Driver specific fields
  licenseNumber: {
    type: String,
    sparse: true
  },
  assignedBusId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus'
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
