const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./server/models/User');

require('dotenv').config();

const testWardenToken = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB');
    
    // Find warden
    const warden = await User.findOne({ role: 'warden' });
    if (!warden) {
      console.log('Warden not found');
      return;
    }
    
    // Create token (same as auth middleware)
    const token = jwt.sign(
      { userId: warden._id, role: warden.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    
    console.log('Warden token:', token);
    console.log('Warden ID:', warden._id);
    console.log('Warden email:', warden.email);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

testWardenToken();
