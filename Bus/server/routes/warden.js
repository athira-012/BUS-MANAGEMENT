const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const GatePass = require('../models/GatePass');
const User = require('../models/User');
const Bus = require('../models/Bus');
const BusAllocationRequest = require('../models/BusAllocationRequest');

// @route   GET /api/warden/gatepasses
// @desc    Get all pending gate passes
// @access  Private (Warden)
router.get('/gatepasses', auth, authorize('warden'), async (req, res) => {
  try {
    const { status = 'pending' } = req.query;

    const gatePasses = await GatePass.find({ status })
      .populate('studentId', 'name email rollNumber phone')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(gatePasses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/warden/gatepass/:id/approve
// @desc    Approve gate pass
// @access  Private (Warden)
router.put('/gatepass/:id/approve', auth, authorize('warden'), async (req, res) => {
  try {
    console.log('Approving gate pass:', req.params.id, 'by warden:', req.userId);
    const { remarks } = req.body;

    const gatePass = await GatePass.findById(req.params.id);

    if (!gatePass) {
      console.log('Gate pass not found:', req.params.id);
      return res.status(404).json({ message: 'Gate pass not found' });
    }

    console.log('Gate pass found:', gatePass);

    if (gatePass.status !== 'pending') {
      console.log('Gate pass already processed:', gatePass.status);
      return res.status(400).json({ 
        message: `Gate pass is already ${gatePass.status}` 
      });
    }

    gatePass.status = 'approved';
    gatePass.approvedBy = req.userId;
    gatePass.approvedAt = new Date();
    if (remarks) gatePass.remarks = remarks;

    await gatePass.save();
    console.log('Gate pass saved');

    // Update student's hasApprovedGatePass flag
    await User.findByIdAndUpdate(gatePass.studentId, {
      hasApprovedGatePass: true
    });
    console.log('Student updated with hasApprovedGatePass flag');

    const updatedGatePass = await GatePass.findById(gatePass._id)
      .populate('studentId', 'name email rollNumber')
      .populate('approvedBy', 'name');

    console.log('Gate pass approved successfully');
    res.json({ 
      message: 'Gate pass approved successfully', 
      gatePass: updatedGatePass 
    });
  } catch (error) {
    console.error('Gate pass approval error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/warden/gatepass/:id/reject
// @desc    Reject gate pass
// @access  Private (Warden)
router.put('/gatepass/:id/reject', auth, authorize('warden'), async (req, res) => {
  try {
    const { remarks } = req.body;

    const gatePass = await GatePass.findById(req.params.id);

    if (!gatePass) {
      return res.status(404).json({ message: 'Gate pass not found' });
    }

    if (gatePass.status !== 'pending') {
      return res.status(400).json({ 
        message: `Gate pass is already ${gatePass.status}` 
      });
    }

    gatePass.status = 'rejected';
    gatePass.approvedBy = req.userId;
    gatePass.approvedAt = new Date();
    if (remarks) gatePass.remarks = remarks;

    await gatePass.save();

    const updatedGatePass = await GatePass.findById(gatePass._id)
      .populate('studentId', 'name email rollNumber')
      .populate('approvedBy', 'name');

    res.json({ 
      message: 'Gate pass rejected', 
      gatePass: updatedGatePass 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/warden/allocate-seat
// @desc    Allocate bus seat to student (hostel students get priority if seats remain after day scholars)
// @access  Private (Warden)
router.post('/allocate-seat', auth, authorize('warden'), async (req, res) => {
  try {
    const { studentId, busId, stopId, seatNumber } = req.body;

    if (!studentId || !busId || !stopId) {
      return res.status(400).json({ 
        message: 'Student ID, Bus ID, and Stop ID are required' 
      });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if hostel student has approved gate pass
    if (student.isHostelStudent && !student.hasApprovedGatePass) {
      return res.status(403).json({ 
        message: 'Hostel student must have an approved gate pass before seat allocation' 
      });
    }

    const bus = await Bus.findById(busId);
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    // Count current allocations for this bus
    const currentAllocations = await User.countDocuments({ busId });

    if (currentAllocations >= bus.capacity) {
      return res.status(400).json({ 
        message: 'Bus is at full capacity' 
      });
    }

    // Update student with bus and seat information
    student.busId = busId;
    student.stopId = stopId;
    student.seatNumber = seatNumber || `S${currentAllocations + 1}`;
    await student.save();

    const updatedStudent = await User.findById(studentId)
      .select('-password')
      .populate('busId')
      .populate('stopId');

    res.json({ 
      message: 'Seat allocated successfully', 
      student: updatedStudent 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/warden/students
// @desc    Get all students with their bus allocation status
// @access  Private (Warden)
router.get('/students', auth, authorize('warden'), async (req, res) => {
  try {
    const { isHostelStudent, hasApprovedGatePass } = req.query;

    const query = { role: 'student' };
    
    if (isHostelStudent !== undefined) {
      query.isHostelStudent = isHostelStudent === 'true';
    }
    
    if (hasApprovedGatePass !== undefined) {
      query.hasApprovedGatePass = hasApprovedGatePass === 'true';
    }

    const students = await User.find(query)
      .select('-password')
      .populate('busId', 'busNumber busName')
      .populate('stopId', 'stopName')
      .sort({ name: 1 });

    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/warden/bus-allocation-requests
// @desc    Get hostel student bus allocation requests
// @access  Private (Warden)
router.get('/bus-allocation-requests', auth, authorize('warden'), async (req, res) => {
  try {
    const requests = await BusAllocationRequest.find({ 
      status: 'pending'
    })
      .populate('studentId', 'name email rollNumber phone isHostelStudent hasApprovedGatePass')
      .populate('stopId', 'stopName stopCode location')
      .populate('suggestedBusId', 'busNumber busName capacity')
      .sort({ requestedAt: -1 });

    // Filter only hostel students
    const hostelRequests = requests.filter(req => req.studentId?.isHostelStudent);

    res.json(hostelRequests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/warden/bus-allocation-requests/:id/approve
// @desc    Warden approves hostel student bus allocation request
// @access  Private (Warden)
router.put('/bus-allocation-requests/:id/approve', auth, authorize('warden'), async (req, res) => {
  try {
    const { remarks } = req.body;

    const request = await BusAllocationRequest.findById(req.params.id)
      .populate('studentId');

    if (!request) {
      return res.status(404).json({ message: 'Allocation request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ 
        message: `Request is already ${request.status}` 
      });
    }

    // Check if student is hostel student
    if (!request.studentId.isHostelStudent) {
      return res.status(400).json({ 
        message: 'Only hostel student requests can be approved by warden' 
      });
    }

    // Check if student has approved gate pass
    if (!request.studentId.hasApprovedGatePass) {
      return res.status(403).json({ 
        message: 'Student must have an approved gate pass before bus allocation' 
      });
    }

    // Update request with warden approval
    request.status = 'warden_approved';
    request.wardenApproved = true;
    request.wardenApprovedBy = req.userId;
    request.wardenApprovedAt = new Date();
    request.priority = 'hostel';
    if (remarks) request.wardenRemarks = remarks;

    await request.save();

    const updatedRequest = await BusAllocationRequest.findById(request._id)
      .populate('studentId', 'name email rollNumber')
      .populate('stopId', 'stopName stopCode')
      .populate('suggestedBusId', 'busNumber busName')
      .populate('wardenApprovedBy', 'name');

    res.json({ 
      message: 'Bus allocation request approved by warden. Admin can now allocate the bus.', 
      request: updatedRequest 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/warden/bus-allocation-requests/:id/reject
// @desc    Warden rejects hostel student bus allocation request
// @access  Private (Warden)
router.put('/bus-allocation-requests/:id/reject', auth, authorize('warden'), async (req, res) => {
  try {
    const { remarks } = req.body;

    const request = await BusAllocationRequest.findById(req.params.id)
      .populate('studentId');

    if (!request) {
      return res.status(404).json({ message: 'Allocation request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ 
        message: `Request is already ${request.status}` 
      });
    }

    request.status = 'warden_rejected';
    request.wardenApprovedBy = req.userId;
    request.wardenApprovedAt = new Date();
    if (remarks) request.wardenRemarks = remarks;

    await request.save();

    const updatedRequest = await BusAllocationRequest.findById(request._id)
      .populate('studentId', 'name email rollNumber')
      .populate('stopId', 'stopName stopCode')
      .populate('wardenApprovedBy', 'name');

    res.json({ 
      message: 'Bus allocation request rejected by warden', 
      request: updatedRequest 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
