# Testing Guide - College Bus Tracker

## 🚀 Quick Start Testing

### Step 1: Setup Environment

1. **Create `.env` file** in the root directory:
```env
MONGODB_URI=mongodb+srv://devuvijayan:<YOUR_PASSWORD>@cluster0.dtq9lpi.mongodb.net/busTckr?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_super_secret_jwt_key_12345
PORT=5000
NODE_ENV=development
```

**IMPORTANT:** Replace `<YOUR_PASSWORD>` with your actual MongoDB Atlas password!

2. **Install dependencies:**
```bash
# Root directory
npm install

# Client directory
cd client
npm install
cd ..
```

3. **Seed the database:**
```bash
npm run seed
```

4. **Start the application:**
```bash
npm run dev:full
```

This will start:
- Backend: http://localhost:5000
- Frontend: http://localhost:3000

---

## 👥 Test User Credentials

After running the seed script, you'll have these test users:

### Admin
- **Email:** admin@college.com
- **Password:** password123

### Warden
- **Email:** warden@college.com
- **Password:** password123

### Driver
- **Email:** driver@college.com
- **Password:** password123

### Student (Day Scholar)
- **Email:** student1@college.com
- **Password:** password123

### Student (Hostel)
- **Email:** student2@college.com
- **Password:** password123

---

## 🧪 Testing Workflow

### Test 1: Admin Functionality

1. **Login as Admin** (admin@college.com / password123)

2. **View Dashboard**
   - ✅ Check statistics (students, buses, stops, drivers)
   - ✅ View today's attendance summary

3. **Add a Bus**
   - Click "Buses" tab
   - Fill form:
     - Bus Number: BUS-001
     - Bus Name: Express Route
     - Capacity: 40
   - Click "Add Bus"
   - ✅ Verify bus appears in the list

4. **Add a Stop**
   - Click "Stops" tab
   - Fill form:
     - Stop Name: Main Gate
     - Stop Code: MG-01
     - Latitude: 10.8505
     - Longitude: 76.2711
     - Address: College Main Gate
   - Click "Add Stop"
   - ✅ Verify stop appears in the list

5. **View Attendance Summary**
   - Click "Attendance" tab
   - ✅ Check attendance grouped by stops
   - ✅ Verify present/absent counts

---

### Test 2: Warden Functionality

1. **Login as Warden** (warden@college.com / password123)

2. **View Gate Passes**
   - Click "Gate Passes" tab
   - ✅ See pending gate pass requests
   - ✅ View student details

3. **Approve a Gate Pass**
   - Click "Approve" on a pending gate pass
   - ✅ Verify success message
   - ✅ Check gate pass disappears from pending list

4. **Allocate Bus Seat**
   - Click "Students & Seat Allocation" tab
   - Select a student without bus assignment
   - Select a bus (with available seats)
   - Select a stop
   - Click "Allocate Seat"
   - ✅ Verify success message
   - ✅ Check student now has bus assignment

5. **Test Hostel Student Restriction**
   - Try to allocate seat to hostel student WITHOUT approved gate pass
   - ✅ Should show error: "Hostel student must have an approved gate pass"

---

### Test 3: Driver Functionality

1. **Login as Driver** (driver@college.com / password123)

2. **View Assigned Bus**
   - ✅ Check bus details displayed
   - ✅ Verify total stops count

3. **View Students by Stop**
   - ✅ See students grouped by stops
   - ✅ Check attendance status for each student
   - ✅ Verify color coding:
     - Red border = All students absent (SKIP THIS STOP)
     - Orange border = Some students absent
     - Green border = All students present

4. **Update Location** (MANDATORY FEATURE)
   - Click "Update Now" button
   - Grant location permission when prompted
   - ✅ Verify "Location updated successfully" message
   - ✅ Check location tracking status shows "Enabled"

5. **Test Automatic Location Tracking**
   - Keep browser open
   - ✅ Location should update automatically in background
   - ✅ Students should see updated location on map

---

### Test 4: Student (Day Scholar) Functionality

1. **Login as Student** (student1@college.com / password123)

2. **View Profile**
   - Click "View/Edit Profile"
   - ✅ Check personal information displayed
   - ✅ Verify student type shows "Day Scholar"
   - ✅ See assigned bus (if allocated)

3. **Edit Profile**
   - Update name, email, or phone
   - Click "Save Changes"
   - ✅ Verify success message
   - ✅ Check updated information persists

4. **Mark Attendance**
   - Click "Mark Attendance"
   - Select today's date
   - Choose "Present"
   - Click "Mark Attendance"
   - ✅ Verify success message

5. **Mark Prior Day Attendance**
   - Select a date from prior 5 days
   - Choose "Absent"
   - Click "Mark Attendance"
   - ✅ Verify success message

6. **Test Date Restriction**
   - Try to mark attendance beyond 5 days
   - ✅ Should not allow (date not in dropdown)

7. **View Attendance History**
   - Click "View Attendance"
   - ✅ See all marked attendance records
   - ✅ Check statistics (total, present, absent)
   - ✅ Verify color-coded badges

8. **View Live Location** (MANDATORY FEATURE)
   - Click "Live Location"
   - ✅ See bus information panel
   - ✅ View driver contact details
   - ✅ Check interactive map with bus marker
   - ✅ See bus route with all stops
   - ✅ Verify last updated timestamp
   - Click "Refresh Location"
   - ✅ Map should update with latest location

9. **Test Auto-Refresh**
   - Keep page open for 30+ seconds
   - ✅ Location should auto-refresh

---

### Test 5: Student (Hostel) Functionality

1. **Login as Hostel Student** (student2@college.com / password123)

2. **View Profile**
   - Click "View/Edit Profile"
   - ✅ Verify student type shows "Hostel Student"
   - ✅ Check gate pass status

3. **Submit Gate Pass**
   - Scroll to "Gate Pass Submission" section
   - Click "Submit Gate Pass"
   - Fill form:
     - Gate Pass Number: GP-2024-001
     - Reason: Weekend Home Visit
     - From Date: (select today)
     - To Date: (select 3 days from now)
   - Click "Submit Gate Pass"
   - ✅ Verify success message

4. **Verify Gate Pass Requirement**
   - ✅ Should not have bus seat until gate pass approved
   - ✅ Gate pass status should show "Not Approved"

5. **After Warden Approval**
   - Ask warden to approve gate pass
   - Refresh profile page
   - ✅ Gate pass status should show "Approved"
   - ✅ Now eligible for seat allocation

---

## 🎯 Feature-Specific Tests

### Test: Red-Marked Stops (Driver View)

**Setup:**
1. Login as multiple students
2. Mark all students at a specific stop as "Absent" for today
3. Login as driver

**Expected Result:**
- ✅ Stop should have RED border
- ✅ "SKIP THIS STOP" badge should appear
- ✅ All students at that stop show "Absent" status

---

### Test: Priority Seat Allocation

**Scenario 1: Day Scholar**
1. Login as warden
2. Allocate seat to day scholar student
3. ✅ Should work immediately (no gate pass needed)

**Scenario 2: Hostel Student WITHOUT Gate Pass**
1. Try to allocate seat to hostel student without approved gate pass
2. ✅ Should show error message
3. ✅ Allocation should fail

**Scenario 3: Hostel Student WITH Approved Gate Pass**
1. Approve gate pass for hostel student
2. Allocate seat to hostel student
3. ✅ Should work successfully
4. ✅ Student should get remaining seats

---

### Test: Attendance Date Validation

**Test 1: Mark Today**
- ✅ Should work

**Test 2: Mark Yesterday**
- ✅ Should work

**Test 3: Mark 5 Days Ago**
- ✅ Should work

**Test 4: Mark 6 Days Ago**
- ✅ Should not be in dropdown

**Test 5: Update Existing Attendance**
- Mark attendance as "Present"
- Mark same date again as "Absent"
- ✅ Should update (not create duplicate)

---

### Test: Live Location System

**Driver Side:**
1. Login as driver
2. Open browser console
3. Check for geolocation permission prompt
4. Grant permission
5. ✅ Location should start updating
6. Check network tab for PUT requests to `/api/driver/location`
7. ✅ Should see periodic updates

**Student Side:**
1. Login as student (with assigned bus)
2. Go to Live Location page
3. ✅ Map should load
4. ✅ Bus marker should appear at driver's location
5. ✅ Last updated time should be recent
6. Wait 30 seconds
7. ✅ Map should auto-refresh

**Test No Location:**
1. Driver doesn't update location
2. Student views live location
3. ✅ Should show "Location Not Updated" status
4. ✅ Map should show default center (India)

---

## 🐛 Common Issues & Solutions

### Issue: "MongoDB connection failed"
**Solution:**
- Check `.env` file has correct password
- Verify MongoDB Atlas IP whitelist (add 0.0.0.0/0 for testing)
- Check internet connection

### Issue: "Location not updating"
**Solution:**
- Grant browser location permission
- Use HTTPS or localhost
- Check browser console for errors
- Verify geolocation API is supported

### Issue: "Port 5000 already in use"
**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Change port in .env
PORT=5001
```

### Issue: "Module not found"
**Solution:**
```bash
# Delete and reinstall
rm -rf node_modules package-lock.json
npm install

# For client
cd client
rm -rf node_modules package-lock.json
npm install
```

### Issue: "Cannot read property of undefined"
**Solution:**
- Check if seed script ran successfully
- Verify database has data
- Check API responses in network tab

---

## ✅ Testing Checklist

### Authentication
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (should fail)
- [ ] Logout functionality
- [ ] Token expiration handling
- [ ] Role-based routing

### Student Features
- [ ] View profile
- [ ] Edit profile
- [ ] Mark attendance (today)
- [ ] Mark attendance (prior 5 days)
- [ ] View attendance history
- [ ] View live location
- [ ] Submit gate pass (hostel only)
- [ ] Auto-refresh location

### Driver Features
- [ ] View assigned bus
- [ ] View students by stop
- [ ] See attendance status
- [ ] Red-marked stops for all absent
- [ ] Update location manually
- [ ] Automatic location tracking

### Warden Features
- [ ] View pending gate passes
- [ ] Approve gate pass
- [ ] Reject gate pass
- [ ] Allocate seat to day scholar
- [ ] Allocate seat to hostel student (with gate pass)
- [ ] Prevent allocation without gate pass
- [ ] View all students

### Admin Features
- [ ] View dashboard statistics
- [ ] Add new bus
- [ ] Add new stop
- [ ] View all buses
- [ ] View all stops
- [ ] View attendance summary
- [ ] Filter attendance by date/stop/bus

### Live Location (MANDATORY)
- [ ] Driver can update location
- [ ] Student can view location on map
- [ ] Auto-refresh works
- [ ] Manual refresh works
- [ ] Location timestamp displayed
- [ ] Route stops displayed
- [ ] No location state handled

---

## 📊 Performance Testing

1. **Load Test:**
   - Create 50+ students
   - Assign to same bus
   - Check driver's student list loads quickly

2. **Map Performance:**
   - Load live location page
   - Check map renders smoothly
   - Verify no lag on refresh

3. **Attendance Query:**
   - Mark attendance for 100+ records
   - View attendance history
   - Check pagination/limit works

---

## 🎉 Success Criteria

All features should:
- ✅ Load without errors
- ✅ Display correct data
- ✅ Show appropriate success/error messages
- ✅ Handle edge cases gracefully
- ✅ Work on different browsers
- ✅ Be responsive on mobile devices

---

**Happy Testing! 🚀**
