const mongoose = require('mongoose');
const User = require('./server/models/User');

require('dotenv').config();

const testWardenLogin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB');
    
    // Find warden
    const warden = await User.findOne({ role: 'warden' });
    console.log('Warden found:', warden ? warden.email : 'None');
    
    if (warden) {
      console.log('Warden ID:', warden._id);
      console.log('Warden email:', warden.email);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

testWardenLogin();
