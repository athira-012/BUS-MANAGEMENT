const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Bus = require('../models/Bus');
const Attendance = require('../models/Attendance');

// @route   GET /api/driver/bus
// @desc    Get driver's assigned bus
// @access  Private (Driver)
router.get('/bus', auth, authorize('driver'), async (req, res) => {
  try {
    const driver = await User.findById(req.userId);

    if (!driver.assignedBusId) {
      return res.status(404).json({ 
        message: 'No bus assigned to you yet' 
      });
    }

    const bus = await Bus.findById(driver.assignedBusId)
      .populate('route');

    res.json(bus);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/driver/students
// @desc    Get list of students at each stop with attendance status
// @access  Private (Driver)
router.get('/students', auth, authorize('driver'), async (req, res) => {
  try {
    const driver = await User.findById(req.userId);

    if (!driver.assignedBusId) {
      return res.status(404).json({ 
        message: 'No bus assigned to you yet' 
      });
    }

    const bus = await Bus.findById(driver.assignedBusId).populate('route');

    // Get all students assigned to this bus
    const students = await User.find({ 
      busId: driver.assignedBusId,
      role: 'student'
    })
      .select('-password')
      .populate('stopId')
      .sort({ 'stopId.stopName': 1, name: 1 });

    // Get today's attendance for these students
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const studentIds = students.map(s => s._id);
    const todayAttendances = await Attendance.find({
      studentId: { $in: studentIds },
      date: today
    });

    // Create a map of student attendance
    const attendanceMap = {};
    todayAttendances.forEach(att => {
      attendanceMap[att.studentId.toString()] = att.status;
    });

    // Group students by stop
    const stopGroups = {};
    students.forEach(student => {
      if (student.stopId) {
        const stopId = student.stopId._id.toString();
        const stopName = student.stopId.stopName;
        
        if (!stopGroups[stopId]) {
          stopGroups[stopId] = {
            stopId: stopId,
            stopName: stopName,
            stopCode: student.stopId.stopCode,
            location: student.stopId.location,
            students: [],
            hasAbsentStudents: false
          };
        }

        const attendanceStatus = attendanceMap[student._id.toString()] || 'not_marked';
        
        stopGroups[stopId].students.push({
          id: student._id,
          name: student.name,
          rollNumber: student.rollNumber,
          seatNumber: student.seatNumber,
          phone: student.phone,
          attendanceStatus
        });

        // Check if any student is absent at this stop
        if (attendanceStatus === 'absent') {
          stopGroups[stopId].hasAbsentStudents = true;
        }
      }
    });

    // Convert to array and sort by route order
    const routeStopIds = bus.route.map(stop => stop._id.toString());
    const stopsWithStudents = routeStopIds
      .map(stopId => stopGroups[stopId])
      .filter(stop => stop !== undefined);

    // Calculate if all students are absent at each stop
    stopsWithStudents.forEach(stop => {
      const presentCount = stop.students.filter(s => s.attendanceStatus === 'present').length;
      stop.allAbsent = presentCount === 0 && stop.students.length > 0;
      stop.presentCount = presentCount;
    });

    // Sort: stops with all students absent first (red), then by route order
    const sortedStops = [
      ...stopsWithStudents.filter(s => s.allAbsent),
      ...stopsWithStudents.filter(s => !s.allAbsent)
    ];

    res.json({
      bus: {
        busNumber: bus.busNumber,
        busName: bus.busName,
        capacity: bus.capacity
      },
      stops: sortedStops,
      totalStudents: students.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/driver/stop-status/:stopId
// @desc    Get detailed status of a specific stop
// @access  Private (Driver)
router.get('/stop-status/:stopId', auth, authorize('driver'), async (req, res) => {
  try {
    const driver = await User.findById(req.userId);

    if (!driver.assignedBusId) {
      return res.status(404).json({ 
        message: 'No bus assigned to you yet' 
      });
    }

    const students = await User.find({ 
      busId: driver.assignedBusId,
      stopId: req.params.stopId,
      role: 'student'
    })
      .select('-password')
      .populate('stopId');

    // Get today's attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const studentIds = students.map(s => s._id);
    const todayAttendances = await Attendance.find({
      studentId: { $in: studentIds },
      date: today
    });

    const attendanceMap = {};
    todayAttendances.forEach(att => {
      attendanceMap[att.studentId.toString()] = att.status;
    });

    const studentsWithAttendance = students.map(student => ({
      id: student._id,
      name: student.name,
      rollNumber: student.rollNumber,
      seatNumber: student.seatNumber,
      phone: student.phone,
      attendanceStatus: attendanceMap[student._id.toString()] || 'not_marked'
    }));

    const absentCount = studentsWithAttendance.filter(
      s => s.attendanceStatus === 'absent'
    ).length;

    res.json({
      stop: students[0]?.stopId || null,
      students: studentsWithAttendance,
      totalStudents: students.length,
      absentCount,
      shouldSkip: absentCount === students.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/driver/location
// @desc    Update bus location
// @access  Private (Driver)
router.put('/location', auth, authorize('driver'), async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ 
        message: 'Latitude and longitude are required' 
      });
    }

    const driver = await User.findById(req.userId);

    if (!driver.assignedBusId) {
      return res.status(404).json({ 
        message: 'No bus assigned to you yet' 
      });
    }

    const bus = await Bus.findByIdAndUpdate(
      driver.assignedBusId,
      {
        currentLocation: {
          latitude,
          longitude,
          lastUpdated: new Date()
        }
      },
      { new: true }
    );

    res.json({ 
      message: 'Location updated successfully',
      location: bus.currentLocation
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
