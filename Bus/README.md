# College Bus Tracker and Attendance System

A comprehensive MERN stack web application for managing college bus transportation and student attendance with real-time location tracking.

## Features

### 👨‍🎓 Student Features
- **Profile Management**: View and edit personal information
- **Attendance Marking**: Mark attendance for today or prior 5 days (present/absent)
- **Attendance History**: View complete attendance records with statistics
- **Live Bus Tracking**: Real-time bus location on interactive map
- **Gate Pass Submission**: Hostel students can submit gate passes for bus seat allocation

### 👨‍💼 Warden Features
- **Gate Pass Management**: Approve or reject gate pass requests from hostel students
- **Seat Allocation**: Allocate bus seats to students (hostel students get priority after day scholars if seats remain)
- **Student Management**: View all students with their bus allocation status

### 🚌 Driver Features
- **Student List by Stop**: View all students at each stop with their attendance status
- **Smart Stop Indicators**: Stops with all students absent are marked in red for easy skipping
- **Live Location Updates**: Automatic GPS tracking with manual update option
- **Bus Information**: View assigned bus and route details

### 👨‍💻 Admin Features
- **Dashboard Statistics**: Overview of students, buses, stops, and attendance
- **Bus Management**: Add and manage buses with capacity tracking
- **Stop Management**: Add and manage bus stops with GPS coordinates
- **Attendance Summary**: View attendance reports by stops with detailed breakdowns

## Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **express-validator** for input validation

### Frontend
- **React** 18 with Hooks
- **React Router** for navigation
- **Axios** for API calls
- **Leaflet** & **React-Leaflet** for maps
- **Lucide React** for icons
- **date-fns** for date formatting

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB installation
- npm or yarn package manager

### Backend Setup

1. **Clone the repository and navigate to the project directory**
   ```bash
   cd Bus
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Edit the `.env` file in the root directory and update:
   ```env
   MONGODB_URI=mongodb+srv://devuvijayan:<YOUR_PASSWORD>@cluster0.dtq9lpi.mongodb.net/busTckr?retryWrites=true&w=majority&appName=Cluster0
   JWT_SECRET=your_secure_jwt_secret_key_here
   PORT=5000
   NODE_ENV=development
   ```
   
   **Important**: Replace `<YOUR_PASSWORD>` with your actual MongoDB password and change `JWT_SECRET` to a secure random string.

4. **Start the backend server**
   ```bash
   npm run dev
   ```
   
   The backend server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to the client directory**
   ```bash
   cd client
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Start the React development server**
   ```bash
   npm start
   ```
   
   The frontend will run on `http://localhost:3000`

### Running Both Servers Concurrently

From the root directory, you can run both servers simultaneously:
```bash
npm run dev:full
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Student Routes
- `GET /api/student/profile` - Get student profile
- `PUT /api/student/profile` - Update student profile
- `POST /api/student/attendance` - Mark attendance
- `GET /api/student/attendance` - View attendance history
- `POST /api/student/gatepass` - Submit gate pass
- `GET /api/student/gatepass` - Get gate passes
- `GET /api/student/bus-location` - Get live bus location

### Warden Routes
- `GET /api/warden/gatepasses` - Get all gate passes
- `PUT /api/warden/gatepass/:id/approve` - Approve gate pass
- `PUT /api/warden/gatepass/:id/reject` - Reject gate pass
- `POST /api/warden/allocate-seat` - Allocate bus seat
- `GET /api/warden/students` - Get all students

### Driver Routes
- `GET /api/driver/bus` - Get assigned bus
- `GET /api/driver/students` - Get students by stop
- `GET /api/driver/stop-status/:stopId` - Get stop details
- `PUT /api/driver/location` - Update bus location

### Admin Routes
- `POST /api/admin/bus` - Add new bus
- `GET /api/admin/buses` - Get all buses
- `PUT /api/admin/bus/:id` - Update bus
- `POST /api/admin/stop` - Add new stop
- `GET /api/admin/stops` - Get all stops
- `PUT /api/admin/stop/:id` - Update stop
- `GET /api/admin/attendance-summary` - Get attendance summary
- `GET /api/admin/users` - Get all users
- `GET /api/admin/dashboard-stats` - Get dashboard statistics

## User Roles & Access

### Student
- Can view/edit their profile
- Mark attendance (today or prior 5 days)
- View attendance history
- Track bus live location
- Submit gate pass (hostel students only)

### Warden
- Approve/reject gate passes
- Allocate bus seats to students
- View all students and their allocation status
- Priority: Day scholars get seats first, then hostel students with approved gate passes

### Driver
- View assigned bus and route
- See student list organized by stops
- View attendance status for each student
- Update bus location (automatic GPS tracking)
- Identify stops to skip (all students absent = red marker)

### Admin
- Full system access
- Add/manage buses and stops
- View comprehensive attendance reports
- Monitor system statistics
- Manage all users

## Business Logic

### Attendance Rules
- Students can mark attendance for today or any of the prior 5 days
- Attendance can be updated if already marked
- Two statuses: Present or Absent

### Seat Allocation Rules
1. Day scholars can be allocated seats directly
2. Hostel students must submit a gate pass
3. Warden must approve the gate pass
4. Only after approval can hostel students be allocated seats
5. Seats are allocated on a first-come, first-served basis within each category

### Stop Management for Drivers
- Green border: All students present or mixed
- Yellow border: Some students absent
- Red border + "SKIP THIS STOP": All students absent
- Helps drivers optimize routes and save time

## Database Models

### User
- Common fields: name, email, password, role, phone
- Student fields: rollNumber, isHostelStudent, busId, stopId, seatNumber, hasApprovedGatePass
- Driver fields: licenseNumber, assignedBusId

### Bus
- busNumber, busName, capacity
- driverId, route (array of stops)
- currentLocation (latitude, longitude, lastUpdated)

### Stop
- stopName, stopCode
- location (latitude, longitude)
- address

### Attendance
- studentId, date, status (present/absent)
- busId, stopId, markedAt
- Unique constraint: one record per student per day

### GatePass
- studentId, gatePassNumber, reason
- fromDate, toDate
- status (pending/approved/rejected)
- approvedBy, approvedAt, remarks

## Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Role-based access control
- Protected API routes
- Input validation with express-validator

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Geolocation Requirements

For live location tracking to work:
- HTTPS connection (or localhost for development)
- Browser geolocation permission granted
- GPS enabled on device

## Development Notes

### Default Test Users
After setting up, you can create test users with different roles using the register endpoint or UI.

### MongoDB Connection
Make sure your MongoDB Atlas cluster allows connections from your IP address in the Network Access settings.

### Environment Variables
Never commit the `.env` file to version control. The `.gitignore` file is configured to exclude it.

## Troubleshooting

### Backend won't start
- Check if MongoDB connection string is correct
- Ensure MongoDB Atlas IP whitelist includes your IP
- Verify all environment variables are set

### Frontend can't connect to backend
- Ensure backend is running on port 5000
- Check proxy setting in `client/package.json`
- Verify CORS is enabled in backend

### Maps not loading
- Check internet connection
- Ensure Leaflet CSS is loaded
- Verify coordinates are valid numbers

### Location not updating
- Grant browser location permissions
- Ensure HTTPS or localhost
- Check browser console for errors

## Future Enhancements

- Push notifications for bus arrival
- SMS alerts for attendance
- Route optimization algorithms
- Mobile app (React Native)
- QR code-based attendance
- Parent portal
- Analytics dashboard
- Export reports to PDF/Excel

## License

This project is created for educational purposes.

## Support

For issues and questions, please create an issue in the repository.

---

**Built with ❤️ using MERN Stack**
