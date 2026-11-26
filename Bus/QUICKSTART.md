# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

**Backend:**
```bash
npm install
```

**Frontend:**
```bash
cd client
npm install
cd ..
```

### Step 2: Configure Database

1. Open `.env` file in the root directory
2. Replace `<db_password>` with your MongoDB Atlas password:
   ```
   MONGODB_URI=mongodb+srv://devuvijayan:YOUR_PASSWORD_HERE@cluster0.dtq9lpi.mongodb.net/busTckr?retryWrites=true&w=majority&appName=Cluster0
   ```

### Step 3: Start the Application

**Option A - Run both servers separately:**

Terminal 1 (Backend):
```bash
npm run dev
```

Terminal 2 (Frontend):
```bash
cd client
npm start
```

**Option B - Run both servers together:**
```bash
npm run dev:full
```

### Step 4: Access the Application

Open your browser and go to: **http://localhost:3000**

## 📝 Create Test Accounts

### Register Users

1. Go to http://localhost:3000/register
2. Create accounts for each role:

**Admin Account:**
- Name: Admin User
- Email: admin@college.edu
- Password: admin123
- Role: Admin

**Warden Account:**
- Name: Warden User
- Email: warden@college.edu
- Password: warden123
- Role: Warden

**Driver Account:**
- Name: Driver User
- Email: driver@college.edu
- Password: driver123
- Role: Driver
- License Number: DL123456

**Student Account (Day Scholar):**
- Name: John Doe
- Email: john@college.edu
- Password: student123
- Role: Student
- Roll Number: CS001
- Hostel Student: No

**Student Account (Hostel):**
- Name: Jane Smith
- Email: jane@college.edu
- Password: student123
- Role: Student
- Roll Number: CS002
- Hostel Student: Yes

## 🎯 Test the Workflow

### 1. Admin Setup (Login as Admin)
1. Go to **Buses** tab
2. Add a bus:
   - Bus Number: BUS001
   - Bus Name: College Express
   - Capacity: 40

3. Go to **Stops** tab
4. Add stops:
   - Stop 1: Main Gate (Code: MG01, Lat: 28.6139, Long: 77.2090)
   - Stop 2: Library (Code: LB01, Lat: 28.6129, Long: 77.2295)

### 2. Hostel Student Gate Pass (Login as Hostel Student)
1. Go to **View/Edit Profile**
2. Submit a gate pass:
   - Gate Pass Number: GP001
   - Reason: Bus Transportation
   - From Date: Today
   - To Date: 30 days from now

### 3. Warden Approval (Login as Warden)
1. Go to **Gate Passes** tab
2. Approve the pending gate pass
3. Go to **Students & Seat Allocation** tab
4. Allocate seat:
   - Select student
   - Select bus
   - Select stop
   - Click "Allocate Seat"

### 4. Student Attendance (Login as Student)
1. Go to **Mark Attendance**
2. Select today's date
3. Mark as "Present"
4. Go to **View Attendance** to see the record

### 5. Driver View (Login as Driver)
1. Admin needs to assign the bus to driver first
2. View students organized by stops
3. See attendance status
4. Click "Update Now" to share location

### 6. Live Location (Login as Student)
1. Go to **Live Location**
2. See bus location on map (after driver updates)
3. View bus route and stops

## 🔧 Common Issues

**Backend won't start:**
- Check if port 5000 is available
- Verify MongoDB connection string

**Frontend can't connect:**
- Ensure backend is running on port 5000
- Check browser console for errors

**Maps not showing:**
- Allow location permissions in browser
- Check internet connection

## 📱 Features to Test

- ✅ Student attendance marking (today + prior 5 days)
- ✅ Gate pass workflow (submit → approve → allocate)
- ✅ Live bus tracking with GPS
- ✅ Stop management for drivers (red = skip)
- ✅ Attendance summary by stops
- ✅ Seat allocation with hostel priority

## 🎉 You're All Set!

The application is now ready to use. Explore all features and customize as needed.

For detailed documentation, see **README.md**
