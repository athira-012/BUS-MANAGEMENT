const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./server/models/User');

dotenv.config();

const testLogin = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Check if admin exists
    const admin = await User.findOne({ email: 'admin@college.edu' });
    
    if (!admin) {
      console.log('❌ Admin account does NOT exist!');
      console.log('Run: npm run seed');
      process.exit(1);
    }

    console.log('✅ Admin account found:');
    console.log('   Email:', admin.email);
    console.log('   Name:', admin.name);
    console.log('   Role:', admin.role);
    console.log('');

    // Test password
    const isMatch = await admin.comparePassword('admin123');
    
    if (isMatch) {
      console.log('✅ Password "admin123" is CORRECT');
      console.log('');
      console.log('Login should work with:');
      console.log('   Email: admin@college.edu');
      console.log('   Password: admin123');
    } else {
      console.log('❌ Password "admin123" is INCORRECT');
      console.log('The admin password might have been changed.');
      console.log('Run: npm run seed (to reset)');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

testLogin();
