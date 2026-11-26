const mongoose = require('mongoose');
const GatePass = require('./server/models/GatePass');
const User = require('./server/models/User');

require('dotenv').config();

const testGatePassAPI = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB');
    
    // Test the same query as the warden API
    const gatePasses = await GatePass.find({ status: 'pending' })
      .populate('studentId', 'name email rollNumber phone')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });

    console.log('Pending gate passes found:', gatePasses.length);
    gatePasses.forEach(gp => {
      console.log(`- Gate Pass: ${gp.gatePassNumber}`);
      console.log(`  Student: ${gp.studentId.name} (${gp.studentId.email})`);
      console.log(`  Roll Number: ${gp.studentId.rollNumber}`);
      console.log(`  Status: ${gp.status}`);
      console.log(`  Created: ${gp.createdAt}`);
      console.log('');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

testGatePassAPI();
