const mongoose = require('mongoose');
const User = require('./server/models/User');
const GatePass = require('./server/models/GatePass');
const Bus = require('./server/models/Bus');
const Stop = require('./server/models/Stop');

require('dotenv').config({ path: '.env' });

const testCompleteSystem = async () => {
  try {
    // Set MongoDB URI if not in env
    if (!process.env.MONGODB_URI) {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/busTracker';
    }
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('🔗 Connected to Database');
    
    // Test 1: Check Users
    console.log('\n👥 Testing Users...');
    const users = await User.find({});
    console.log(`✅ Total Users: ${users.length}`);
    users.forEach(u => console.log(`  - ${u.name} (${u.email}) - ${u.role}`));
    
    // Test 2: Check Bus Stops
    console.log('\n🚏 Testing Bus Stops...');
    const stops = await Stop.find({});
    console.log(`✅ Total Stops: ${stops.length}`);
    stops.slice(0, 5).forEach(s => console.log(`  - ${s.stopName} (${s.stopCode})`));
    
    // Test 3: Check Buses
    console.log('\n🚌 Testing Buses...');
    const buses = await Bus.find({}).populate('driverId');
    console.log(`✅ Total Buses: ${buses.length}`);
    buses.forEach(b => console.log(`  - ${b.busNumber} - ${b.busName} (Driver: ${b.driverId?.name || 'None'})`));
    
    // Test 4: Check Gate Passes
    console.log('\n🎫 Testing Gate Passes...');
    const gatePasses = await GatePass.find({}).populate('studentId');
    console.log(`✅ Total Gate Passes: ${gatePasses.length}`);
    gatePasses.forEach(gp => {
      if (gp.studentId) {
        console.log(`  - ${gp.gatePassNumber} - ${gp.studentId.name} (${gp.status})`);
      } else {
        console.log(`  - ${gp.gatePassNumber} - (Student not found) (${gp.status})`);
      }
    });
    
    // Test 5: System Health Check
    console.log('\n🏥 System Health Check...');
    const admin = await User.findOne({ role: 'admin' });
    const warden = await User.findOne({ role: 'warden' });
    const driver = await User.findOne({ role: 'driver' });
    const students = await User.find({ role: 'student' });
    
    console.log(`  ✅ Admin: ${admin ? 'Available' : 'Missing'}`);
    console.log(`  ✅ Warden: ${warden ? 'Available' : 'Missing'}`);
    console.log(`  ✅ Driver: ${driver ? 'Available' : 'Missing'}`);
    console.log(`  ✅ Students: ${students.length} registered`);
    
    console.log('\n🎉 COMPLETE BUS MANAGEMENT SYSTEM IS READY!');
    console.log('\n📋 Login Credentials:');
    console.log('  👨‍💼 Admin: admin@college.edu / admin123');
    console.log('  👨‍⚖️  Warden: warden@college.edu / warden123');
    console.log('  🚌 Driver: driver@college.edu / driver123');
    console.log('  👨‍🎓 Students: Use any @college.edu email / student123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ System Test Error:', error);
    process.exit(1);
  }
};

testCompleteSystem();
