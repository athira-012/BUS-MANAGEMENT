const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Bus = require('../models/Bus');
const Stop = require('../models/Stop');
const Attendance = require('../models/Attendance');
const BusAllocationRequest = require('../models/BusAllocationRequest');

// @route   POST /api/admin/bus
// @desc    Add a new bus
// @access  Private (Admin)
router.post('/bus', auth, authorize('admin'), async (req, res) => {
  try {
    const { busNumber, busName, capacity, driverId, route } = req.body;

    if (!busNumber || !busName || !capacity) {
      return res.status(400).json({ 
        message: 'Bus number, name, and capacity are required' 
      });
    }

    // Check if bus number already exists
    const existingBus = await Bus.findOne({ busNumber });
    if (existingBus) {
      return res.status(400).json({ 
        message: 'Bus number already exists' 
      });
    }

    // Verify driver if provided
    if (driverId) {
      const driver = await User.findById(driverId);
      if (!driver || driver.role !== 'driver') {
        return res.status(400).json({ message: 'Invalid driver ID' });
      }
    }

    const bus = new Bus({
      busNumber,
      busName,
      capacity,
      driverId,
      route: route || []
    });

    await bus.save();

    // Update driver's assignedBusId if driver is provided
    if (driverId) {
      await User.findByIdAndUpdate(driverId, { assignedBusId: bus._id });
    }

    const populatedBus = await Bus.findById(bus._id)
      .populate('driverId', 'name phone licenseNumber')
      .populate('route');

    res.status(201).json({ 
      message: 'Bus added successfully', 
      bus: populatedBus 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/buses
// @desc    Get all buses
// @access  Private (Admin)
router.get('/buses', auth, authorize('admin'), async (req, res) => {
  try {
    const buses = await Bus.find()
      .populate('driverId', 'name phone licenseNumber')
      .populate('route')
      .sort({ busNumber: 1 });

    // Get student count for each bus
    const busesWithCounts = await Promise.all(
      buses.map(async (bus) => {
        const studentCount = await User.countDocuments({ 
          busId: bus._id,
          role: 'student'
        });
        
        return {
          ...bus.toObject(),
          studentCount,
          availableSeats: bus.capacity - studentCount
        };
      })
    );

    res.json(busesWithCounts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/admin/bus/:id
// @desc    Update bus details
// @access  Private (Admin)
router.put('/bus/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const { busName, capacity, driverId, route, isActive } = req.body;

    const bus = await Bus.findById(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    if (busName) bus.busName = busName;
    if (capacity) bus.capacity = capacity;
    if (route) bus.route = route;
    if (isActive !== undefined) bus.isActive = isActive;

    if (driverId) {
      const driver = await User.findById(driverId);
      if (!driver || driver.role !== 'driver') {
        return res.status(400).json({ message: 'Invalid driver ID' });
      }
      
      // Remove old driver assignment
      if (bus.driverId) {
        await User.findByIdAndUpdate(bus.driverId, { assignedBusId: null });
      }
      
      bus.driverId = driverId;
      await User.findByIdAndUpdate(driverId, { assignedBusId: bus._id });
    }

    await bus.save();

    const updatedBus = await Bus.findById(bus._id)
      .populate('driverId', 'name phone licenseNumber')
      .populate('route');

    res.json({ 
      message: 'Bus updated successfully', 
      bus: updatedBus 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/admin/stop
// @desc    Add a new stop
// @access  Private (Admin)
router.post('/stop', auth, authorize('admin'), async (req, res) => {
  try {
    const { stopName, stopCode, latitude, longitude, address } = req.body;

    if (!stopName || !stopCode || !latitude || !longitude) {
      return res.status(400).json({ 
        message: 'Stop name, code, latitude, and longitude are required' 
      });
    }

    // Check if stop code already exists
    const existingStop = await Stop.findOne({ stopCode });
    if (existingStop) {
      return res.status(400).json({ 
        message: 'Stop code already exists' 
      });
    }

    const stop = new Stop({
      stopName,
      stopCode,
      location: {
        latitude,
        longitude
      },
      address
    });

    await stop.save();

    res.status(201).json({ 
      message: 'Stop added successfully', 
      stop 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/stops/public
// @desc    Get all stops (public access for registration)
// @access  Public
router.get('/stops/public', async (req, res) => {
  try {
    const stops = await Stop.find({ isActive: true }).sort({ stopName: 1 });
    res.json(stops);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/stops
// @desc    Get all stops
// @access  Private (Admin)
router.get('/stops', auth, authorize('admin'), async (req, res) => {
  try {
    const stops = await Stop.find().sort({ stopName: 1 });

    // Get student count for each stop
    const stopsWithCounts = await Promise.all(
      stops.map(async (stop) => {
        const studentCount = await User.countDocuments({ 
          stopId: stop._id,
          role: 'student'
        });
        
        return {
          ...stop.toObject(),
          studentCount
        };
      })
    );

    res.json(stopsWithCounts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/admin/stop/:id
// @desc    Update stop details
// @access  Private (Admin)
router.put('/stop/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const { stopName, latitude, longitude, address, isActive } = req.body;

    const updateData = {};
    if (stopName) updateData.stopName = stopName;
    if (latitude || longitude) {
      updateData.location = {};
      if (latitude) updateData.location.latitude = latitude;
      if (longitude) updateData.location.longitude = longitude;
    }
    if (address) updateData.address = address;
    if (isActive !== undefined) updateData.isActive = isActive;

    const stop = await Stop.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!stop) {
      return res.status(404).json({ message: 'Stop not found' });
    }

    res.json({ 
      message: 'Stop updated successfully', 
      stop 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/attendance-summary
// @desc    Get attendance summary by stops
// @access  Private (Admin)
router.get('/attendance-summary', auth, authorize('admin'), async (req, res) => {
  try {
    const { date, stopId, busId, month, year } = req.query;

    let query = {};

    // Handle monthly summary
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      query.date = { $gte: startDate, $lte: endDate };
    } else {
      // Default to today if no date provided
      const queryDate = date ? new Date(date) : new Date();
      queryDate.setHours(0, 0, 0, 0);
      query.date = queryDate;
    }

    if (stopId) query.stopId = stopId;
    if (busId) query.busId = busId;

    const attendances = await Attendance.find(query)
      .populate('studentId', 'name rollNumber phone')
      .populate('stopId', 'stopName stopCode')
      .populate('busId', 'busNumber busName')
      .sort({ date: -1 });

    // Group by stop
    const stopSummary = {};
    attendances.forEach(att => {
      if (att.stopId) {
        const stopId = att.stopId._id.toString();
        
        if (!stopSummary[stopId]) {
          stopSummary[stopId] = {
            stop: {
              id: att.stopId._id,
              name: att.stopId.stopName,
              code: att.stopId.stopCode
            },
            present: 0,
            absent: 0,
            students: []
          };
        }

        if (att.status === 'present') {
          stopSummary[stopId].present++;
        } else {
          stopSummary[stopId].absent++;
        }

        stopSummary[stopId].students.push({
          id: att.studentId._id,
          name: att.studentId.name,
          rollNumber: att.studentId.rollNumber,
          status: att.status,
          date: att.date,
          bus: att.busId ? {
            number: att.busId.busNumber,
            name: att.busId.busName
          } : null
        });
      }
    });

    const summary = Object.values(stopSummary);

    res.json({
      date: query.date,
      totalRecords: attendances.length,
      summary,
      isMonthly: !!(month && year),
      month: month,
      year: year
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin)
router.get('/users', auth, authorize('admin'), async (req, res) => {
  try {
    const { role } = req.query;

    const query = {};
    if (role) query.role = role;

    const users = await User.find(query)
      .select('-password')
      .populate('busId', 'busNumber busName')
      .populate('stopId', 'stopName')
      .populate('assignedBusId', 'busNumber busName')
      .sort({ name: 1 });

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/dashboard-stats
// @desc    Get dashboard statistics
// @access  Private (Admin)
router.get('/dashboard-stats', auth, authorize('admin'), async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalDrivers = await User.countDocuments({ role: 'driver' });
    const totalBuses = await Bus.countDocuments({ isActive: true });
    const totalStops = await Stop.countDocuments({ isActive: true });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayAttendance = await Attendance.find({ date: today });
    const presentToday = todayAttendance.filter(a => a.status === 'present').length;
    const absentToday = todayAttendance.filter(a => a.status === 'absent').length;

    res.json({
      totalStudents,
      totalDrivers,
      totalBuses,
      totalStops,
      todayAttendance: {
        total: todayAttendance.length,
        present: presentToday,
        absent: absentToday,
        notMarked: totalStudents - todayAttendance.length
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/bus-allocation-requests
// @desc    Get all bus allocation requests
// @access  Private (Admin)
router.get('/bus-allocation-requests', auth, authorize('admin'), async (req, res) => {
  try {
    // Admin sees:
    // 1. Day scholar requests with status 'pending'
    // 2. Hostel requests with status 'warden_approved'
    const requests = await BusAllocationRequest.find({ 
      $or: [
        { status: 'pending' },
        { status: 'warden_approved' }
      ]
    })
      .populate('studentId', 'name email rollNumber phone isHostelStudent hasApprovedGatePass')
      .populate('stopId', 'stopName stopCode location')
      .populate('suggestedBusId', 'busNumber busName capacity')
      .populate('approvedBusId', 'busNumber busName')
      .populate('processedBy', 'name')
      .populate('wardenApprovedBy', 'name')
      .sort({ priority: 1, requestedAt: 1 }); // Day scholars first, then by date

    // Add available seat count for suggested buses
    const requestsWithSeats = await Promise.all(
      requests.map(async (req) => {
        if (req.suggestedBusId) {
          const studentCount = await User.countDocuments({ 
            busId: req.suggestedBusId._id,
            role: 'student'
          });
          return {
            ...req.toObject(),
            availableSeats: req.suggestedBusId.capacity - studentCount
          };
        }
        return req.toObject();
      })
    );

    res.json(requestsWithSeats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/admin/bus-allocation-requests/:id/approve
// @desc    Approve bus allocation request
// @access  Private (Admin)
router.put('/bus-allocation-requests/:id/approve', auth, authorize('admin'), async (req, res) => {
  try {
    const { busId, seatNumber, remarks } = req.body;

    const request = await BusAllocationRequest.findById(req.params.id)
      .populate('studentId')
      .populate('stopId');

    if (!request) {
      return res.status(404).json({ message: 'Allocation request not found' });
    }

    // Check status based on student type
    if (request.studentId.isHostelStudent) {
      // Hostel students must be warden_approved
      if (request.status !== 'warden_approved') {
        return res.status(400).json({ 
          message: 'Hostel student request must be approved by warden first' 
        });
      }
      
      // Check if hostel student has approved gate pass
      if (!request.studentId.hasApprovedGatePass) {
        return res.status(403).json({ 
          message: 'Hostel student must have an approved gate pass before bus allocation' 
        });
      }
    } else {
      // Day scholars should be pending
      if (request.status !== 'pending') {
        return res.status(400).json({ 
          message: `Request is already ${request.status}` 
        });
      }
    }

    // Use suggested bus or admin-provided bus
    const finalBusId = busId || request.suggestedBusId;

    if (!finalBusId) {
      return res.status(400).json({ 
        message: 'Bus ID is required for approval' 
      });
    }

    // Check if bus exists and has capacity
    const bus = await Bus.findById(finalBusId);
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    const currentStudentCount = await User.countDocuments({ 
      busId: finalBusId,
      role: 'student'
    });

    if (currentStudentCount >= bus.capacity) {
      return res.status(400).json({ 
        message: 'Bus is at full capacity' 
      });
    }

    // Check priority: Ensure day scholars are allocated first
    if (request.studentId.isHostelStudent) {
      const dayScholarPendingCount = await BusAllocationRequest.countDocuments({
        status: 'pending',
        priority: 'day_scholar'
      });
      
      if (dayScholarPendingCount > 0) {
        return res.status(400).json({ 
          message: `Cannot allocate hostel student. ${dayScholarPendingCount} day scholar request(s) are still pending. Please allocate day scholars first.` 
        });
      }
    }

    // Update student with bus allocation
    const autoSeatNumber = seatNumber || `S${currentStudentCount + 1}`;
    
    await User.findByIdAndUpdate(request.studentId._id, {
      busId: finalBusId,
      stopId: request.stopId._id,
      seatNumber: autoSeatNumber
    });

    // Update allocation request
    request.status = 'approved';
    request.approvedBusId = finalBusId;
    request.seatNumber = autoSeatNumber;
    request.processedBy = req.userId;
    request.processedAt = new Date();
    if (remarks) request.remarks = remarks;

    await request.save();

    const updatedRequest = await BusAllocationRequest.findById(request._id)
      .populate('studentId', 'name email rollNumber')
      .populate('stopId', 'stopName stopCode')
      .populate('approvedBusId', 'busNumber busName')
      .populate('processedBy', 'name')
      .populate('wardenApprovedBy', 'name');

    res.json({ 
      message: 'Bus allocation approved successfully', 
      request: updatedRequest 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/admin/bus-allocation-requests/:id/reject
// @desc    Reject bus allocation request
// @access  Private (Admin)
router.put('/bus-allocation-requests/:id/reject', auth, authorize('admin'), async (req, res) => {
  try {
    const { remarks } = req.body;

    const request = await BusAllocationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Allocation request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ 
        message: `Request is already ${request.status}` 
      });
    }

    request.status = 'rejected';
    request.processedBy = req.userId;
    request.processedAt = new Date();
    if (remarks) request.remarks = remarks;

    await request.save();

    const updatedRequest = await BusAllocationRequest.findById(request._id)
      .populate('studentId', 'name email rollNumber')
      .populate('stopId', 'stopName stopCode')
      .populate('processedBy', 'name');

    res.json({ 
      message: 'Bus allocation request rejected', 
      request: updatedRequest 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
