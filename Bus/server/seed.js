const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Bus = require('./models/Bus');
const Stop = require('./models/Stop');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Bus.deleteMany({});
    await Stop.deleteMany({});

    console.log('Cleared existing data');

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@college.edu',
      password: 'admin123',
      role: 'admin',
      phone: '9876543210'
    });

    // Create Warden
    const warden = await User.create({
      name: 'Warden User',
      email: 'warden@college.edu',
      password: 'warden123',
      role: 'warden',
      phone: '9876543211'
    });

    // Create Driver
    const driver = await User.create({
      name: 'Rajesh Kumar',
      email: 'driver@college.edu',
      password: 'driver123',
      role: 'driver',
      phone: '9876543212',
      licenseNumber: 'DL1234567890'
    });

    console.log('Created admin, warden, and driver');

    // Create Stops - Kerala Route
    const stops = await Stop.insertMany([
      {
        stopName: 'Mookkannoor',
        stopCode: 'MKR01',
        location: { latitude: 10.1500, longitude: 76.3500 },
        address: 'Mookkannoor, Kerala'
      },
      {
        stopName: 'Kokkunney',
        stopCode: 'KKN01',
        location: { latitude: 10.1600, longitude: 76.3600 },
        address: 'Kokkunney, Kerala'
      },
      {
        stopName: 'Angamaly',
        stopCode: 'ANG01',
        location: { latitude: 10.1910, longitude: 76.3870 },
        address: 'Angamaly, Kerala'
      },
      {
        stopName: 'Karukutty',
        stopCode: 'KRK01',
        location: { latitude: 10.1750, longitude: 76.3750 },
        address: 'Karukutty, Kerala'
      },
      {
        stopName: 'Nedumbassery',
        stopCode: 'NDB01',
        location: { latitude: 10.1520, longitude: 76.3910 },
        address: 'Nedumbassery, Kerala'
      },
      {
        stopName: 'Manjapra',
        stopCode: 'MJP01',
        location: { latitude: 10.0200, longitude: 76.4800 },
        address: 'Manjapra, Kerala'
      },
      {
        stopName: 'Vappala',
        stopCode: 'VPL01',
        location: { latitude: 10.1100, longitude: 76.3900 },
        address: 'Vappala, Kerala'
      },
      {
        stopName: 'Puliyanam',
        stopCode: 'PLY01',
        location: { latitude: 10.1300, longitude: 76.4000 },
        address: 'Puliyanam, Kerala'
      },
      {
        stopName: 'Kidangoor',
        stopCode: 'KDG01',
        location: { latitude: 10.1400, longitude: 76.4100 },
        address: 'Kidangoor, Kerala'
      },
      {
        stopName: 'Kalady',
        stopCode: 'KLD01',
        location: { latitude: 10.1670, longitude: 76.4500 },
        address: 'Kalady, Kerala'
      },
      {
        stopName: 'Malayattoor',
        stopCode: 'MLY01',
        location: { latitude: 10.1800, longitude: 76.5200 },
        address: 'Malayattoor, Kerala'
      },
      {
        stopName: 'Thumboormuzhi',
        stopCode: 'TMZ01',
        location: { latitude: 10.2900, longitude: 76.5800 },
        address: 'Thumboormuzhi, Kerala'
      },
      {
        stopName: 'Athirappilly',
        stopCode: 'ATH01',
        location: { latitude: 10.2850, longitude: 76.5700 },
        address: 'Athirappilly, Kerala'
      },
      {
        stopName: 'Vazhachal',
        stopCode: 'VZC01',
        location: { latitude: 10.3100, longitude: 76.5900 },
        address: 'Vazhachal, Kerala'
      },
      {
        stopName: 'Paniyeli Poru',
        stopCode: 'PNP01',
        location: { latitude: 10.2700, longitude: 76.5500 },
        address: 'Paniyeli Poru, Kerala'
      },
      {
        stopName: 'Illithodu',
        stopCode: 'ILT01',
        location: { latitude: 10.2600, longitude: 76.5400 },
        address: 'Illithodu, Kerala'
      },
      {
        stopName: 'Angamaly Church',
        stopCode: 'ANC01',
        location: { latitude: 10.1920, longitude: 76.3880 },
        address: 'Angamaly Church, Kerala'
      }
    ]);

    console.log('Created stops');

    // Create Bus
    const bus = await Bus.create({
      busNumber: 'BUS001',
      busName: 'Kerala Express',
      capacity: 40,
      driverId: driver._id,
      route: stops.map(s => s._id),
      currentLocation: {
        latitude: 10.1910,
        longitude: 76.3870,
        lastUpdated: new Date()
      }
    });

    // Update driver with assigned bus
    await User.findByIdAndUpdate(driver._id, { assignedBusId: bus._id });

    console.log('Created bus and assigned to driver');

    // Create Students
    const students = await User.insertMany([
      {
        name: 'Rahul Sharma',
        email: 'rahul@college.edu',
        password: 'student123',
        role: 'student',
        phone: '9876543213',
        rollNumber: 'CS001',
        isHostelStudent: false,
        busId: bus._id,
        stopId: stops[0]._id,
        seatNumber: 'S1'
      },
      {
        name: 'Priya Singh',
        email: 'priya@college.edu',
        password: 'student123',
        role: 'student',
        phone: '9876543214',
        rollNumber: 'CS002',
        isHostelStudent: false,
        busId: bus._id,
        stopId: stops[0]._id,
        seatNumber: 'S2'
      },
      {
        name: 'Amit Patel',
        email: 'amit@college.edu',
        password: 'student123',
        role: 'student',
        phone: '9876543215',
        rollNumber: 'CS003',
        isHostelStudent: true,
        hasApprovedGatePass: true,
        busId: bus._id,
        stopId: stops[1]._id,
        seatNumber: 'S3'
      },
      {
        name: 'Sneha Reddy',
        email: 'sneha@college.edu',
        password: 'student123',
        role: 'student',
        phone: '9876543216',
        rollNumber: 'CS004',
        isHostelStudent: true,
        hasApprovedGatePass: true,
        busId: bus._id,
        stopId: stops[1]._id,
        seatNumber: 'S4'
      },
      {
        name: 'Vikram Joshi',
        email: 'vikram@college.edu',
        password: 'student123',
        role: 'student',
        phone: '9876543217',
        rollNumber: 'CS005',
        isHostelStudent: false,
        busId: bus._id,
        stopId: stops[2]._id,
        seatNumber: 'S5'
      },
      {
        name: 'Anjali Verma',
        email: 'anjali@college.edu',
        password: 'student123',
        role: 'student',
        phone: '9876543218',
        rollNumber: 'CS006',
        isHostelStudent: false
        // Not assigned to bus yet
      }
    ]);

    console.log('Created students');

    console.log('\n✅ Database seeded successfully!\n');
    console.log('Login Credentials:');
    console.log('==================');
    console.log('\nAdmin:');
    console.log('  Email: admin@college.edu');
    console.log('  Password: admin123');
    console.log('\nWarden:');
    console.log('  Email: warden@college.edu');
    console.log('  Password: warden123');
    console.log('\nDriver:');
    console.log('  Email: driver@college.edu');
    console.log('  Password: driver123');
    console.log('\nStudents:');
    console.log('  Email: rahul@college.edu (Day Scholar - Assigned)');
    console.log('  Email: priya@college.edu (Day Scholar - Assigned)');
    console.log('  Email: amit@college.edu (Hostel - Assigned)');
    console.log('  Email: sneha@college.edu (Hostel - Assigned)');
    console.log('  Email: vikram@college.edu (Day Scholar - Assigned)');
    console.log('  Email: anjali@college.edu (Day Scholar - Not Assigned)');
    console.log('  Password: student123 (for all students)\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
