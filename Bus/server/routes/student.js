const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const GatePass = require('../models/GatePass');
const Bus = require('../models/Bus');

// @route   GET /api/student/profile
// @desc    Get student profile
// @access  Private (Student)
router.get('/profile', auth, authorize('student'), async (req, res) => {
  try {
    const student = await User.findById(req.userId)
      .select('-password')
      .populate('busId')
      .populate('stopId');
    
    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/student/profile
// @desc    Update student profile
// @access  Private (Student)
router.put('/profile', auth, authorize('student'), async (req, res) => {
  try {
    const { name, phone, email } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (email) updateData.email = email;

    const student = await User.findByIdAndUpdate(
      req.userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password').populate('busId').populate('stopId');

    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/student/attendance
// @desc    Mark attendance (today or prior 5 days)
// @access  Private (Student)
router.post('/attendance', auth, authorize('student'), async (req, res) => {
  try {
    const { date, status } = req.body;
    
    if (!date || !status) {
      return res.status(400).json({ message: 'Date and status are required' });
    }

    if (!['present', 'absent'].includes(status)) {
      return res.status(400).json({ message: 'Status must be either present or absent' });
    }

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const fiveDaysAgo = new Date(today);
    fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

    // Check if date is within allowed range (today or prior 5 days)
    if (attendanceDate > today || attendanceDate < fiveDaysAgo) {
      return res.status(400).json({ 
        message: 'You can only mark attendance for today or the prior 5 days' 
      });
    }

    const student = await User.findById(req.userId);

    // NEW: Check if bus is assigned
    if (!student.busId) {
      return res.status(403).json({ 
        message: 'Bus not assigned yet. Please wait for admin/warden to allocate your bus seat before marking attendance.',
        requiresBusAllocation: true
      });
    }

    // Check if attendance already exists for this date
    let attendance = await Attendance.findOne({
      studentId: req.userId,
      date: attendanceDate
    });

    if (attendance) {
      // Update existing attendance
      attendance.status = status;
      attendance.markedAt = new Date();
      await attendance.save();
    } else {
      // Create new attendance
      attendance = new Attendance({
        studentId: req.userId,
        date: attendanceDate,
        status,
        busId: student.busId,
        stopId: student.stopId
      });
      await attendance.save();
    }

    res.json({ 
      message: 'Attendance marked successfully', 
      attendance 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/student/attendance
// @desc    View attendance history
// @access  Private (Student)
router.get('/attendance', auth, authorize('student'), async (req, res) => {
  try {
    const { startDate, endDate, limit = 30 } = req.query;

    const query = { studentId: req.userId };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const attendances = await Attendance.find(query)
      .populate('busId', 'busNumber busName')
      .populate('stopId', 'stopName')
      .sort({ date: -1 })
      .limit(parseInt(limit));

    res.json(attendances);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/student/gatepass
// @desc    Submit gate pass for hostel students
// @access  Private (Student - Hostel)
router.post('/gatepass', auth, authorize('student'), async (req, res) => {
  try {
    const student = await User.findById(req.userId);

    if (!student.isHostelStudent) {
      return res.status(403).json({ 
        message: 'Only hostel students can submit gate passes' 
      });
    }

    const { gatePassNumber, reason, fromDate, toDate } = req.body;

    if (!gatePassNumber || !reason || !fromDate || !toDate) {
      return res.status(400).json({ 
        message: 'All fields are required' 
      });
    }

    // Check if gate pass number already exists
    const existingGatePass = await GatePass.findOne({ gatePassNumber });
    if (existingGatePass) {
      return res.status(400).json({ 
        message: 'Gate pass number already exists' 
      });
    }

    const gatePass = new GatePass({
      studentId: req.userId,
      gatePassNumber,
      reason,
      fromDate: new Date(fromDate),
      toDate: new Date(toDate)
    });

    await gatePass.save();

    res.status(201).json({ 
      message: 'Gate pass submitted successfully', 
      gatePass 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/student/gatepass
// @desc    Get student's gate passes
// @access  Private (Student)
router.get('/gatepass', auth, authorize('student'), async (req, res) => {
  try {
    const gatePasses = await GatePass.find({ studentId: req.userId })
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(gatePasses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/student/bus-location
// @desc    Get live bus location
// @access  Private (Student)
router.get('/bus-location', auth, authorize('student'), async (req, res) => {
  try {
    const student = await User.findById(req.userId);

    if (!student.busId) {
      return res.status(404).json({ 
        message: 'No bus assigned to you yet' 
      });
    }

    const bus = await Bus.findById(student.busId)
      .populate('driverId', 'name phone')
      .populate('route');

    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    res.json({
      bus: {
        busNumber: bus.busNumber,
        busName: bus.busName,
        driver: bus.driverId,
        route: bus.route
      },
      currentLocation: bus.currentLocation
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
