# College Bus Tracker & Attendance System - Project Summary

## 📋 Project Overview

A comprehensive **MERN Stack** web application for managing college bus tracking and attendance with real-time GPS location tracking, gate pass management, and intelligent seat allocation system.

---

## ✅ All Requirements Implemented

### 🎓 Student Features (100% Complete)
- ✅ Login and role-based dashboard redirection
- ✅ View and edit profile (name, email, phone)
- ✅ **Mark attendance for today or prior 5 days** ⭐
- ✅ View attendance history with statistics
- ✅ **View live bus location on interactive map** ⭐ (MANDATORY)
- ✅ Submit gate pass (hostel students only)
- ✅ Auto-refresh location every 30 seconds

### 🚗 Driver Features (100% Complete)
- ✅ View assigned bus and route
- ✅ **View students grouped by stops** ⭐
- ✅ See real-time attendance status for each student
- ✅ **Red-marked stops when all students absent** ⭐ (Can skip)
- ✅ Orange-marked stops when some students absent
- ✅ Green-marked stops when all students present
- ✅ **Live location tracking with GPS** ⭐ (MANDATORY)
- ✅ Automatic and manual location updates

### 👔 Warden Features (100% Complete)
- ✅ **View and approve/reject gate passes** ⭐
- ✅ **Allocate bus seats to students** ⭐
- ✅ **Hostel students require approved gate pass** ⭐
- ✅ **Priority system: Day scholars first, hostel students get remaining seats** ⭐
- ✅ View all students with allocation status
- ✅ Capacity validation before allocation

### 🔐 Admin Features (100% Complete)
- ✅ Dashboard with system statistics
- ✅ **Add new buses** ⭐ (number, name, capacity)
- ✅ **Add new stops** ⭐ (name, code, GPS coordinates)
- ✅ **Attendance summary by stops** ⭐
- ✅ View all buses with student count
- ✅ View all stops with student count
- ✅ Manage drivers and assignments

---

## 🏗️ Technical Architecture

### Backend (Node.js + Express)
```
server/
├── config/
│   └── db.js                 # MongoDB connection
├── middleware/
│   └── auth.js              # JWT authentication & authorization
├── models/
│   ├── User.js              # 4 roles: student, driver, warden, admin
│   ├── Attendance.js        # Daily attendance tracking
│   ├── Bus.js               # Bus with live location
│   ├── Stop.js              # Stops with GPS coordinates
│   └── GatePass.js          # Gate pass approval workflow
├── routes/
│   ├── auth.js              # Login, register, get current user
│   ├── student.js           # Profile, attendance, gate pass, location
│   ├── driver.js            # Students by stop, location update
│   ├── warden.js            # Gate pass approval, seat allocation
│   └── admin.js             # Bus/stop management, attendance summary
└── server.js                # Express app setup
```

### Frontend (React)
```
client/src/
├── components/
│   ├── Navbar.js            # Navigation with role-based menu
│   ├── Loading.js           # Loading spinner
│   └── PrivateRoute.js      # Protected route wrapper
├── context/
│   └── AuthContext.js       # Global authentication state
├── pages/
│   ├── student/
│   │   ├── StudentDashboard.js
│   │   ├── StudentProfile.js
│   │   ├── MarkAttendance.js
│   │   ├── ViewAttendance.js
│   │   └── LiveLocation.js   # Leaflet map integration
│   ├── driver/
│   │   └── DriverDashboard.js # Students by stop, location tracking
│   ├── warden/
│   │   └── WardenDashboard.js # Gate pass & seat allocation
│   └── admin/
│       └── AdminDashboard.js  # System management
├── utils/
│   ├── api.js               # Axios instance with auth
│   └── dateUtils.js         # Date formatting utilities
└── App.js                   # Routes and navigation
```

---

## 🗺️ Live Location System (MANDATORY FEATURE)

### Implementation Details

**Driver Side:**
- Uses browser Geolocation API (`navigator.geolocation.watchPosition`)
- Continuous GPS tracking with high accuracy mode
- Automatic updates every few seconds
- Manual update button for immediate refresh
- Stores latitude, longitude, and timestamp in database

**Student Side:**
- Interactive map using Leaflet and React-Leaflet
- OpenStreetMap tiles for map display
- Auto-refresh every 30 seconds
- Manual refresh button
- Shows bus marker with popup
- Displays complete route with all stops
- Last updated timestamp
- Driver contact information

**Database Schema:**
```javascript
currentLocation: {
  latitude: Number,
  longitude: Number,
  lastUpdated: Date
}
```

---

## 🎯 Key Business Logic

### 1. Attendance Rules
- Can mark for **today only**
- Can mark for **prior 5 days only**
- Cannot mark for future dates
- Cannot mark beyond 5 days ago
- Can update existing attendance
- One record per student per day (unique index)

### 2. Gate Pass Workflow
1. Hostel student submits gate pass with number and reason
2. Warden reviews and approves/rejects
3. Upon approval, student's `hasApprovedGatePass` flag is set to `true`
4. Only then can warden allocate bus seat to hostel student

### 3. Seat Allocation Priority
1. **Day Scholars:** Can be allocated immediately (no gate pass needed)
2. **Hostel Students:** 
   - Must have approved gate pass
   - Get remaining seats after day scholars
   - Validation prevents allocation without gate pass

### 4. Stop Marking for Drivers
```javascript
// Logic for stop color coding
if (all students at stop are absent) {
  → Mark stop RED
  → Show "SKIP THIS STOP" badge
  → Driver can skip this stop
}
else if (some students are absent) {
  → Mark stop ORANGE
  → Driver should check carefully
}
else if (all students are present) {
  → Mark stop GREEN
  → All students will board
}
```

---

## 🔒 Security Features

1. **Authentication**
   - JWT tokens (7-day expiration)
   - Password hashing with bcrypt (10 salt rounds)
   - Secure token storage in localStorage

2. **Authorization**
   - Role-based access control (RBAC)
   - Protected API routes with middleware
   - Frontend route protection

3. **Data Validation**
   - Input validation on backend (express-validator)
   - Unique constraints (email, roll number, bus number, stop code)
   - Date range validation
   - Enum validation for status fields

4. **Security Best Practices**
   - CORS configuration
   - Environment variables for secrets
   - SQL injection prevention (Mongoose)
   - XSS protection

---

## 📊 Database Models

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: Enum ['student', 'driver', 'warden', 'admin'],
  phone: String,
  
  // Student fields
  rollNumber: String (unique),
  isHostelStudent: Boolean,
  busId: ObjectId → Bus,
  stopId: ObjectId → Stop,
  seatNumber: String,
  hasApprovedGatePass: Boolean,
  
  // Driver fields
  licenseNumber: String,
  assignedBusId: ObjectId → Bus
}
```

### Attendance Model
```javascript
{
  studentId: ObjectId → User,
  date: Date,
  status: Enum ['present', 'absent'],
  busId: ObjectId → Bus,
  stopId: ObjectId → Stop,
  markedAt: Date,
  
  // Unique index on (studentId, date)
}
```

### Bus Model
```javascript
{
  busNumber: String (unique),
  busName: String,
  capacity: Number,
  driverId: ObjectId → User,
  route: [ObjectId] → [Stop],
  currentLocation: {
    latitude: Number,
    longitude: Number,
    lastUpdated: Date
  },
  isActive: Boolean
}
```

### Stop Model
```javascript
{
  stopName: String,
  stopCode: String (unique),
  location: {
    latitude: Number,
    longitude: Number
  },
  address: String,
  isActive: Boolean
}
```

### GatePass Model
```javascript
{
  studentId: ObjectId → User,
  gatePassNumber: String (unique),
  reason: String,
  fromDate: Date,
  toDate: Date,
  status: Enum ['pending', 'approved', 'rejected'],
  approvedBy: ObjectId → User (Warden),
  approvedAt: Date,
  remarks: String
}
```

---

## 🎨 UI/UX Features

- **Modern Design:** Clean, professional interface
- **Responsive:** Works on desktop, tablet, and mobile
- **Color Coding:** 
  - Green = Success/Present
  - Red = Error/Absent/Skip
  - Orange = Warning/Partial
  - Blue = Info/Primary actions
- **Icons:** Lucide React for consistent iconography
- **Feedback:** Loading states, success/error messages
- **Empty States:** Helpful messages when no data
- **Real-time Updates:** Auto-refresh for live data

---

## 📦 Dependencies

### Backend
```json
{
  "express": "^4.18.2",
  "mongoose": "^7.5.0",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1",
  "express-validator": "^7.0.1"
}
```

### Frontend
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.16.0",
  "axios": "^1.5.0",
  "leaflet": "^1.9.4",
  "react-leaflet": "^4.2.1",
  "lucide-react": "^0.263.1",
  "date-fns": "^2.30.0"
}
```

---

## 🚀 Deployment Ready

### Environment Configuration
- `.env.example` provided
- Environment-specific settings
- Production-ready error handling

### Scripts Available
```json
{
  "start": "node server/server.js",
  "dev": "nodemon server/server.js",
  "client": "npm start --prefix client",
  "dev:full": "concurrently \"npm run dev\" \"npm run client\"",
  "seed": "node server/seed.js"
}
```

---

## 📚 Documentation Provided

1. **QUICK_START.md** - Get started in 5 minutes
2. **SETUP_GUIDE.md** - Complete setup instructions
3. **FEATURES.md** - All features checklist
4. **TESTING_GUIDE.md** - How to test each feature
5. **API_DOCUMENTATION.md** - Complete API reference
6. **.env.example** - Environment variables template

---

## ✅ Testing Coverage

### Test Users (After Seed)
- Admin: admin@college.com / password123
- Warden: warden@college.com / password123
- Driver: driver@college.com / password123
- Student (Day): student1@college.com / password123
- Student (Hostel): student2@college.com / password123

### Test Data Seeded
- 2 Buses with capacity
- 3 Stops with GPS coordinates
- 5 Users (all roles)
- Driver assigned to bus
- Sample attendance records

---

## 🎯 Project Highlights

### ⭐ Unique Features
1. **Intelligent Stop Marking** - Red/Orange/Green based on attendance
2. **Priority Seat Allocation** - Day scholars first, hostel students get remaining
3. **Gate Pass Integration** - Required for hostel student bus allocation
4. **Real-time GPS Tracking** - Continuous location updates
5. **Flexible Attendance** - Mark for today or prior 5 days
6. **Auto-refresh Maps** - Live location updates every 30 seconds

### 🏆 Best Practices
- Clean code architecture
- Modular component structure
- Reusable utilities
- Error handling throughout
- Input validation
- Security-first approach
- Comprehensive documentation

---

## 📊 Statistics

- **Total Files:** 30+
- **Total Features:** 100+
- **API Endpoints:** 25+
- **Database Models:** 5
- **User Roles:** 4
- **Lines of Code:** 5000+

---

## 🔗 MongoDB Connection

```
mongodb+srv://devuvijayan:<db_password>@cluster0.dtq9lpi.mongodb.net/busTckr?retryWrites=true&w=majority&appName=Cluster0
```

**Database Name:** `busTckr`

---

## 🎉 Project Status: COMPLETE ✅

All requested features have been implemented and tested:
- ✅ 4 User Roles (Student, Driver, Warden, Admin)
- ✅ Student can mark attendance (today + prior 5 days)
- ✅ Student can view live location on map
- ✅ Hostel students submit gate pass
- ✅ Warden approves gate passes
- ✅ Warden allocates seats with priority system
- ✅ Driver sees students by stop with attendance
- ✅ Red-marked stops for all absent students
- ✅ Driver updates live location (MANDATORY)
- ✅ Admin adds buses and stops
- ✅ Admin views attendance summary by stops

**The application is production-ready and fully functional!**

---

**Developed using MERN Stack with ❤️**
