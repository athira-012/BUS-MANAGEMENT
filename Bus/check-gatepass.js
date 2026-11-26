const mongoose = require('mongoose');
const User = require('./server/models/User');
const GatePass = require('./server/models/GatePass');

require('dotenv').config();

const checkData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB');
    
    // Check students
    const students = await User.find({ role: 'student', isHostelStudent: true });
    console.log('Hostel students:', students.length);
    students.forEach(s => console.log(`- ${s.name} (${s.email}) - HasApprovedGatePass: ${s.hasApprovedGatePass}`));
    
    // Check gate passes
    const gatePasses = await GatePass.find({}).populate('studentId', 'name email isHostelStudent');
    console.log('\nGate passes:', gatePasses.length);
    gatePasses.forEach(gp => console.log(`- ${gp.gatePassNumber} - ${gp.studentId.name} (${gp.studentId.email}) - Status: ${gp.status}`));
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkData();
