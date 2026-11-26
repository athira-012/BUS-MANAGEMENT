const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Bus = require('../models/Bus');
const BusAllocationRequest = require('../models/BusAllocationRequest');
const { auth } = require('../middleware/auth');

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public (In production, admin should create accounts)
router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['student', 'driver', 'warden', 'admin']).withMessage('Invalid role')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, role, phone, rollNumber, isHostelStudent, licenseNumber, preferredStopId } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Restrict admin registration - only one admin allowed
    if (role === 'admin') {
      const existingAdmin = await User.findOne({ role: 'admin' });
      if (existingAdmin) {
        return res.status(403).json({ message: 'Admin account already exists. Only one admin is allowed in the system.' });
      }
    }

    // Create user object
    const userData = {
      name,
      email,
      password,
      role,
      phone
    };

    // Add role-specific fields
    if (role === 'student') {
      userData.rollNumber = rollNumber;
      userData.isHostelStudent = isHostelStudent || false;
      // Store preferred stop (will be used during seat allocation)
      if (preferredStopId) {
        userData.stopId = preferredStopId;
      }
    } else if (role === 'driver') {
      userData.licenseNumber = licenseNumber;
    }

    const user = new User(userData);
    await user.save();

    // If student with preferred stop, create bus allocation request
    if (role === 'student' && preferredStopId) {
      // Find buses that serve this stop
      const busesServingStop = await Bus.find({ 
        route: preferredStopId,
        isActive: true 
      }).sort({ capacity: -1 });

      // Suggest the first available bus (or null if none found)
      const suggestedBus = busesServingStop.length > 0 ? busesServingStop[0]._id : null;

      // Create allocation request with priority
      await BusAllocationRequest.create({
        studentId: user._id,
        stopId: preferredStopId,
        suggestedBusId: suggestedBus,
        status: 'pending',
        priority: isHostelStudent ? 'hostel' : 'day_scholar'
      });
    }

    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isHostelStudent: user.isHostelStudent,
        hasApprovedGatePass: user.hasApprovedGatePass
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select('-password')
      .populate('busId')
      .populate('stopId')
      .populate('assignedBusId');
    
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
