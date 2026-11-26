# Complete Setup and Testing Guide

## 📋 Prerequisites Checklist

Before starting, ensure you have:
- ✅ Node.js (v14 or higher) installed
- ✅ npm or yarn package manager
- ✅ MongoDB Atlas account (or local MongoDB)
- ✅ Modern web browser (Chrome, Firefox, Safari, Edge)
- ✅ Text editor (VS Code recommended)
- ✅ Git (optional, for version control)

## 🔧 Installation Steps

### Step 1: Install Backend Dependencies

Open terminal in the project root directory:

```bash
npm install
```

This will install:
- express (web framework)
- mongoose (MongoDB ODM)
- bcryptjs (password hashing)
- jsonwebtoken (authentication)
- cors (cross-origin requests)
- dotenv (environment variables)
- express-validator (input validation)
- nodemon (development server)
- concurrently (run multiple commands)

### Step 2: Install Frontend Dependencies

Navigate to client directory and install:

```bash
cd client
npm install
cd ..
```

This will install:
- react & react-dom
- react-router-dom (routing)
- axios (HTTP client)
- leaflet & react-leaflet (maps)
- lucide-react (icons)
- date-fns (date formatting)

### Step 3: Configure Environment Variables

1. The `.env` file is already created in the root directory
2. Open it and update the MongoDB password:

```env
MONGODB_URI=mongodb+srv://devuvijayan:YOUR_ACTUAL_PASSWORD@cluster0.dtq9lpi.mongodb.net/busTckr?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=change_this_to_a_random_secure_string_in_production
PORT=5000
NODE_ENV=development
```

**Important Security Notes:**
- Replace `YOUR_ACTUAL_PASSWORD` with your MongoDB Atlas password
- Change `JWT_SECRET` to a long random string (at least 32 characters)
- Never commit the `.env` file to version control

### Step 4: Seed the Database (Optional but Recommended)

To populate the database with sample data:

```bash
npm run seed
```

This creates:
- 1 Admin user
- 1 Warden user
- 1 Driver user
- 6 Student users (mix of hostel and day scholars)
- 1 Bus with 40 seats
- 4 Bus stops with GPS coordinates

**Login credentials will be displayed in the terminal after seeding.**

### Step 5: Start the Application

**Option A - Run servers separately (recommended for development):**

Terminal 1 (Backend):
```bash
npm run dev
```
Backend runs on: http://localhost:5000

Terminal 2 (Frontend):
```bash
cd client
npm start
```
Frontend runs on: http://localhost:3000

**Option B - Run both servers together:**
```bash
npm run dev:full
```

## 🧪 Testing Guide

### Test 1: Authentication System

#### Register New User
1. Go to http://localhost:3000/register
2. Fill in the form:
   - Name: Test Student
   - Email: test@college.edu
   - Password: test123
   - Phone: 1234567890
   - Role: Student
   - Roll Number: TEST001
   - Check "I am a hostel student" if testing hostel workflow
3. Click "Create Account"
4. Should redirect to student dashboard

#### Login
1. Go to http://localhost:3000/login
2. Use seeded credentials or your registered account
3. Should redirect to role-specific dashboard

#### Logout
1. Click "Logout" button in navbar
2. Should redirect to login page

### Test 2: Student Features

Login as a student (email: rahul@college.edu, password: student123)

#### View/Edit Profile
1. Click "View/Edit Profile"
2. Update phone number
3. Click "Save Changes"
4. Verify success message
5. Check that bus and stop information is displayed (if assigned)

#### Mark Attendance
1. Click "Mark Attendance"
2. Select today's date
3. Choose "Present"
4. Click "Mark Attendance"
5. Verify success message
6. Try marking attendance for yesterday
7. Try marking attendance for 6 days ago (should fail)

#### View Attendance History
1. Click "View Attendance"
2. Verify attendance records are displayed
3. Check statistics (Total, Present, Absent)
4. Verify the attendance you just marked appears

#### Live Bus Location
1. Click "Live Location"
2. Should see bus information
3. Map should display (if driver has updated location)
4. Click "Refresh Location" to update
5. View route stops list

#### Gate Pass (Hostel Students Only)
1. Login as hostel student (email: amit@college.edu, password: student123)
2. Go to "View/Edit Profile"
3. Click "Submit Gate Pass"
4. Fill in:
   - Gate Pass Number: GP123
   - Reason: Bus Transportation
   - From Date: Today
   - To Date: 30 days from today
5. Click "Submit Gate Pass"
6. Verify success message

### Test 3: Warden Features

Login as warden (email: warden@college.edu, password: warden123)

#### Approve Gate Pass
1. Should see "Gate Passes" tab with pending requests
2. Click "Approve" on a pending gate pass
3. Verify success message
4. Gate pass should disappear from pending list

#### Allocate Bus Seat
1. Click "Students & Seat Allocation" tab
2. In "Allocate Bus Seat" form:
   - Select a student (not yet assigned)
   - Select bus: BUS001 - College Express
   - Select stop: Any available stop
   - Seat Number: Leave empty for auto-assignment
3. Click "Allocate Seat"
4. Verify success message
5. Check "All Students" table - student should now show bus assignment

#### View Students
1. Scroll to "All Students" table
2. Verify all students are listed
3. Check columns: Name, Roll Number, Type, Gate Pass, Bus, Stop, Seat
4. Hostel students should show gate pass status

### Test 4: Driver Features

Login as driver (email: driver@college.edu, password: driver123)

#### View Dashboard
1. Should see bus information (BUS001)
2. Total stops count
3. Location tracking status

#### View Students by Stop
1. Scroll to "Students by Stop" section
2. Each stop should show:
   - Stop name and code
   - List of students at that stop
   - Seat numbers
   - Attendance status
3. Stops with all students absent should be marked in RED

#### Update Location
1. Allow browser location permission when prompted
2. Click "Update Now" button
3. Verify success message
4. Location should update automatically every 30 seconds

#### Test Stop Skipping Logic
1. Login as multiple students
2. Mark all students at one stop as "Absent"
3. Login as driver
4. That stop should be marked in RED with "SKIP THIS STOP" badge

### Test 5: Admin Features

Login as admin (email: admin@college.edu, password: admin123)

#### View Dashboard Statistics
1. Should see overview with:
   - Total Students
   - Total Buses
   - Total Stops
   - Total Drivers
   - Today's Attendance (Present, Absent, Not Marked)

#### Add New Bus
1. Click "Buses" tab
2. Fill in "Add New Bus" form:
   - Bus Number: BUS002
   - Bus Name: Campus Shuttle
   - Capacity: 30
3. Click "Add Bus"
4. Verify success message
5. New bus should appear in "All Buses" table

#### Add New Stop
1. Click "Stops" tab
2. Fill in "Add New Stop" form:
   - Stop Name: Engineering Block
   - Stop Code: EB01
   - Latitude: 28.6150
   - Longitude: 77.2100
   - Address: Near Engineering Building
3. Click "Add Stop"
4. Verify success message
5. New stop should appear in "All Stops" table

#### View Attendance Summary
1. Click "Attendance" tab
2. Should see attendance summary by stops for today
3. Each stop shows:
   - Stop name and code
   - Present and Absent counts
   - Detailed student list with status

### Test 6: Cross-Role Workflow

Complete workflow testing all roles:

#### Scenario: New Hostel Student Gets Bus Seat

1. **Student registers** (hostel student)
   - Register with email: newstudent@college.edu
   - Mark as hostel student

2. **Student submits gate pass**
   - Login as new student
   - Go to profile
   - Submit gate pass

3. **Warden approves gate pass**
   - Login as warden
   - Approve the gate pass

4. **Warden allocates seat**
   - Still as warden
   - Allocate bus seat to the student

5. **Student marks attendance**
   - Login as student
   - Mark attendance as present

6. **Driver sees student in list**
   - Login as driver
   - Student should appear in the stop's student list

7. **Admin views report**
   - Login as admin
   - Check attendance summary
   - Student should appear in the report

### Test 7: Edge Cases and Validation

#### Attendance Date Validation
1. Try marking attendance for 7 days ago (should fail)
2. Try marking attendance for future date (should fail)
3. Mark attendance twice for same date (should update, not duplicate)

#### Seat Allocation Validation
1. Try allocating seat to student already assigned (should fail)
2. Try allocating seat when bus is full (should fail)
3. Try allocating seat to hostel student without gate pass (should fail)

#### Authentication
1. Try accessing protected routes without login (should redirect to login)
2. Try accessing admin routes as student (should show access denied)
3. Try accessing student routes as driver (should show access denied)

#### Form Validation
1. Try registering with invalid email (should show error)
2. Try registering with short password (should show error)
3. Try adding bus with negative capacity (should show error)

## 🐛 Common Issues and Solutions

### Issue 1: Backend won't start
**Error**: `Error: listen EADDRINUSE: address already in use :::5000`

**Solution**: Port 5000 is already in use
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

### Issue 2: MongoDB connection fails
**Error**: `MongoServerError: bad auth`

**Solution**: 
- Check MongoDB password in `.env` file
- Ensure IP address is whitelisted in MongoDB Atlas
- Verify connection string format

### Issue 3: Frontend can't connect to backend
**Error**: `Network Error` or `404 Not Found`

**Solution**:
- Ensure backend is running on port 5000
- Check `proxy` setting in `client/package.json`
- Verify CORS is enabled in backend

### Issue 4: Maps not loading
**Error**: Map container is blank

**Solution**:
- Check internet connection (maps load from CDN)
- Verify Leaflet CSS is imported
- Check browser console for errors
- Ensure coordinates are valid numbers

### Issue 5: Location not updating
**Error**: Geolocation error

**Solution**:
- Grant browser location permissions
- Use HTTPS or localhost (geolocation requires secure context)
- Check if GPS is enabled on device

### Issue 6: JWT token expired
**Error**: `Token is not valid`

**Solution**:
- Logout and login again
- Token expires after 7 days
- Check JWT_SECRET is set correctly

## 📊 Performance Testing

### Load Testing Checklist
- [ ] Create 50+ student accounts
- [ ] Assign all students to buses
- [ ] Mark attendance for all students
- [ ] Test pagination on large datasets
- [ ] Check API response times
- [ ] Monitor database query performance

### Browser Testing
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile browsers (responsive design)

## ✅ Feature Completion Checklist

### Student Features
- [x] Registration and login
- [x] Profile view and edit
- [x] Mark attendance (today + prior 5 days)
- [x] View attendance history with stats
- [x] Live bus location tracking
- [x] Gate pass submission (hostel students)

### Warden Features
- [x] View pending gate passes
- [x] Approve/reject gate passes
- [x] Allocate bus seats
- [x] View all students with allocation status
- [x] Priority: Day scholars first, then hostel with gate pass

### Driver Features
- [x] View assigned bus
- [x] View students organized by stops
- [x] See attendance status for each student
- [x] Update bus location (GPS tracking)
- [x] Red markers for stops to skip (all absent)

### Admin Features
- [x] Dashboard with statistics
- [x] Add and manage buses
- [x] Add and manage stops
- [x] View attendance summary by stops
- [x] View all users

### System Features
- [x] JWT authentication
- [x] Role-based access control
- [x] Password hashing
- [x] Input validation
- [x] Error handling
- [x] Responsive design

## 🎉 Success Criteria

Your application is working correctly if:

1. ✅ All 4 user roles can login successfully
2. ✅ Students can mark and view attendance
3. ✅ Gate pass workflow works (submit → approve → allocate)
4. ✅ Driver can see student lists with attendance status
5. ✅ Red stops appear when all students are absent
6. ✅ Live location updates on the map
7. ✅ Admin can add buses and stops
8. ✅ Attendance summary shows correct data
9. ✅ No console errors in browser
10. ✅ All forms validate input correctly

## 📝 Next Steps

After successful testing:

1. **Customize**: Modify colors, logos, and branding
2. **Enhance**: Add new features based on requirements
3. **Deploy**: Deploy to production server
4. **Monitor**: Set up logging and monitoring
5. **Maintain**: Regular backups and updates

## 🆘 Getting Help

If you encounter issues:

1. Check browser console for errors
2. Check terminal for backend errors
3. Review this guide and README.md
4. Verify all environment variables are set
5. Ensure database is accessible
6. Check MongoDB Atlas network access settings

---

**Happy Testing! 🚀**
