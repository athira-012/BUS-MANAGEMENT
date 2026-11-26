# College Bus Tracker & Attendance System - Setup Guide

## 🚀 Quick Start Guide

This is a comprehensive MERN stack application for managing college bus tracking and attendance with 4 user roles: **Student**, **Driver**, **Warden**, and **Admin**.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **npm** (v6 or higher)
- **MongoDB Atlas Account** (or local MongoDB)
- **Modern Web Browser** (Chrome, Firefox, Edge)

---

## 🔧 Installation Steps

### 1. Clone or Navigate to Project Directory

```bash
cd c:\Users\ASUS\Desktop\Bus
```

### 2. Create Environment File

Create a `.env` file in the root directory:

```bash
# Copy the example file
copy .env.example .env
```

Edit the `.env` file and update with your credentials:

```env
# MongoDB Connection - REPLACE <db_password> with your actual password
MONGODB_URI=mongodb+srv://devuvijayan:<db_password>@cluster0.dtq9lpi.mongodb.net/busTckr?retryWrites=true&w=majority&appName=Cluster0

# JWT Secret - Use a strong random string
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345

# Server Port
PORT=5000

# Node Environment
NODE_ENV=development
```

**Important:** Replace `<db_password>` with your actual MongoDB Atlas password!

### 3. Install Backend Dependencies

```bash
npm install
```

### 4. Install Frontend Dependencies

```bash
cd client
npm install
cd ..
```

### 5. Seed Initial Data (Optional but Recommended)

This will create sample users, buses, and stops:

```bash
npm run seed
```

**Default Users Created:**
- **Admin:** admin@college.com / password123
- **Warden:** warden@college.com / password123
- **Driver:** driver@college.com / password123
- **Student (Day Scholar):** student1@college.com / password123
- **Student (Hostel):** student2@college.com / password123

---

## 🏃 Running the Application

### Option 1: Run Both Server and Client Together (Recommended)

```bash
npm run dev:full
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend React app on `http://localhost:3000`

### Option 2: Run Separately

**Terminal 1 - Backend:**
```bash
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

---

## 👥 User Roles & Features

### 🎓 Student Features

1. **View/Edit Profile**
   - Update personal information (name, email, phone)
   - View assigned bus and seat details
   - Submit gate pass (for hostel students)

2. **Mark Attendance**
   - Mark attendance for today or prior 5 days
   - Choose Present or Absent status
   - Update previously marked attendance

3. **View Attendance History**
   - See all attendance records
   - View statistics (total, present, absent days)
   - Filter by date range

4. **Live Location Tracking**
   - Track assigned bus in real-time on map
   - View bus route and stops
   - Auto-refresh every 30 seconds
   - See driver contact information

5. **Gate Pass (Hostel Students Only)**
   - Submit gate pass with number and reason
   - Required for bus seat allocation
   - View approval status

### 🚌 Driver Features

1. **View Assigned Bus**
   - See bus details and capacity
   - View complete route with stops

2. **Student List by Stop**
   - See all students at each stop
   - View attendance status for each student
   - **Red-marked stops** indicate all students absent (can skip)
   - **Orange-marked stops** indicate some students absent
   - **Green-marked stops** indicate all students present

3. **Live Location Update**
   - Automatic location tracking (if browser supports)
   - Manual location update button
   - Real-time GPS tracking for students

### 👔 Warden Features

1. **Gate Pass Management**
   - View all pending gate pass requests
   - Approve or reject gate passes
   - Add remarks to decisions

2. **Bus Seat Allocation**
   - Allocate bus seats to students
   - **Priority System:** Day scholars get priority, hostel students get remaining seats
   - **Hostel Student Requirement:** Must have approved gate pass before allocation
   - View all students and their allocation status

### 🔐 Admin Features

1. **Dashboard Overview**
   - View total students, buses, stops, drivers
   - Today's attendance summary (present, absent, not marked)
   - System-wide statistics

2. **Bus Management**
   - Add new buses with number, name, and capacity
   - View all buses with student count
   - See available seats per bus
   - Assign drivers to buses

3. **Stop Management**
   - Add new stops with name, code, and GPS coordinates
   - View all stops with student count
   - Manage stop locations

4. **Attendance Summary**
   - View attendance by stops
   - See detailed student-wise attendance
   - Filter by date, stop, or bus
   - Export-ready data format

---

## 🗺️ Live Location Feature

### How It Works:

1. **Driver Side:**
   - Driver's browser requests GPS permission
   - Location is automatically tracked and updated every few seconds
   - Driver can manually update location anytime
   - Location data includes latitude, longitude, and timestamp

2. **Student Side:**
   - Students can view their assigned bus location on an interactive map
   - Map auto-refreshes every 30 seconds
   - Shows bus route with all stops
   - Displays driver contact information

### Requirements:
- Browser must support Geolocation API
- HTTPS connection (or localhost for testing)
- Location permissions granted by driver

---

## 📊 Database Models

### User Model
- Supports 4 roles: student, driver, warden, admin
- Student-specific: rollNumber, isHostelStudent, busId, stopId, seatNumber
- Driver-specific: licenseNumber, assignedBusId

### Attendance Model
- Tracks daily attendance (present/absent)
- Links to student, bus, and stop
- Allows marking for today and prior 5 days

### Bus Model
- Bus details: number, name, capacity
- Current location (latitude, longitude, lastUpdated)
- Route (array of stop references)
- Assigned driver

### Stop Model
- Stop information: name, code, address
- GPS coordinates (latitude, longitude)

### GatePass Model
- For hostel students only
- Status: pending, approved, rejected
- Date range and reason
- Approval tracking

---

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- Input validation
- CORS enabled

---

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Student Routes
- `GET /api/student/profile` - Get profile
- `PUT /api/student/profile` - Update profile
- `POST /api/student/attendance` - Mark attendance
- `GET /api/student/attendance` - View attendance history
- `POST /api/student/gatepass` - Submit gate pass
- `GET /api/student/gatepass` - View gate passes
- `GET /api/student/bus-location` - Get live bus location

### Driver Routes
- `GET /api/driver/bus` - Get assigned bus
- `GET /api/driver/students` - Get students by stop
- `PUT /api/driver/location` - Update bus location

### Warden Routes
- `GET /api/warden/gatepasses` - Get gate passes
- `PUT /api/warden/gatepass/:id/approve` - Approve gate pass
- `PUT /api/warden/gatepass/:id/reject` - Reject gate pass
- `POST /api/warden/allocate-seat` - Allocate bus seat
- `GET /api/warden/students` - Get all students

### Admin Routes
- `POST /api/admin/bus` - Add bus
- `GET /api/admin/buses` - Get all buses
- `POST /api/admin/stop` - Add stop
- `GET /api/admin/stops` - Get all stops
- `GET /api/admin/attendance-summary` - Get attendance summary
- `GET /api/admin/dashboard-stats` - Get dashboard statistics

---

## 🎨 Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Leaflet** - Maps integration
- **React Leaflet** - React wrapper for Leaflet
- **Lucide React** - Icons
- **date-fns** - Date utilities

---

## 📱 Browser Compatibility

- Chrome (recommended)
- Firefox
- Edge
- Safari (with location permissions)

---

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Verify your MongoDB Atlas password in `.env`
- Check if your IP is whitelisted in MongoDB Atlas
- Ensure network connectivity

### Location Not Updating
- Grant location permissions in browser
- Use HTTPS or localhost
- Check browser console for errors

### Port Already in Use
- Change PORT in `.env` file
- Kill process using the port: `netstat -ano | findstr :5000`

### Module Not Found Errors
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- For client: `cd client && npm install`

---

## 📞 Support

For issues or questions:
1. Check existing documentation
2. Review console logs for errors
3. Verify all dependencies are installed
4. Ensure MongoDB connection is working

---

## 🚀 Deployment

For production deployment:
1. Set `NODE_ENV=production` in `.env`
2. Update `JWT_SECRET` with a strong random string
3. Configure MongoDB Atlas for production
4. Build frontend: `cd client && npm run build`
5. Deploy to platforms like Heroku, Vercel, or AWS

---

## ✅ Testing the Application

1. **Login as Admin** (admin@college.com / password123)
   - Add buses and stops
   - View dashboard statistics

2. **Login as Warden** (warden@college.com / password123)
   - Approve gate passes
   - Allocate seats to students

3. **Login as Driver** (driver@college.com / password123)
   - View student list by stops
   - Update location

4. **Login as Student** (student1@college.com / password123)
   - Mark attendance
   - View live location
   - Update profile

---

## 📝 Notes

- **Hostel students** must have approved gate pass before seat allocation
- **Day scholars** get seat priority over hostel students
- Attendance can be marked for today and prior 5 days only
- Live location requires browser geolocation support
- Red-marked stops indicate all students absent (driver can skip)

---

**Happy Tracking! 🚌📍**
