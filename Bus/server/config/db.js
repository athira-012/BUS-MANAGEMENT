const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Check if MONGODB_URI is defined
    if (!process.env.MONGODB_URI) {
      console.error('❌ MONGODB_URI is not defined in .env file');
      console.error('Please create a .env file in the root directory with your MongoDB connection string');
      console.error('Example: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database');
      process.exit(1);
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    
    if (error.message.includes('ETIMEOUT') || error.message.includes('querySrv')) {
      console.error('\n🔧 Troubleshooting steps:');
      console.error('1. Check your MongoDB Atlas password in .env file');
      console.error('2. Verify your IP address is whitelisted in MongoDB Atlas (or use 0.0.0.0/0 for all IPs)');
      console.error('3. Ensure your internet connection is stable');
      console.error('4. Verify the MongoDB URI format is correct\n');
    }
    
    process.exit(1);
  }
};

module.exports = connectDB;
