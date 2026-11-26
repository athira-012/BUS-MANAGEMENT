# 🚀 Quick Start - College Bus Tracker

## ⚡ Get Started in 5 Minutes!

### Step 1: Create `.env` File

Create a file named `.env` in the root directory (`c:\Users\ASUS\Desktop\Bus\.env`):

```env
MONGODB_URI=mongodb+srv://devuvijayan:YOUR_PASSWORD_HERE@cluster0.dtq9lpi.mongodb.net/busTckr?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=my_super_secret_jwt_key_12345_change_in_production
PORT=5000
NODE_ENV=development
```

**⚠️ IMPORTANT:** Replace `YOUR_PASSWORD_HERE` with your actual MongoDB Atlas password!

---

### Step 2: Install Dependencies

Open PowerShell in the project directory and run:

```powershell
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

---

### Step 3: Seed Database (Optional but Recommended)

This creates test users, buses, and **17 Kerala bus stops**:

```powershell
npm run seed
```

**Test Users Created:**
- Admin: admin@college.edu / admin123
- Warden: warden@college.edu / warden123
- Driver: driver@college.edu / driver123
- Students: rahul@college.edu, priya@college.edu, amit@college.edu / student123

**Bus Stops Created:**
- Mookkannoor, Kokkunney, Angamaly, Karukutty, Nedumbassery
- Manjapra, Vappala, Puliyanam, Kidangoor, Kalady
- Malayattoor, Thumboormuzhi, Athirappilly, Vazhachal
- Paniyeli Poru, Illithodu, Angamaly Church

---

### Step 4: Start the Application

```powershell
npm run dev:full
```

This starts both backend and frontend:
- **Backend:** http://localhost:5000
- **Frontend:** http://localhost:3000

---

### Step 5: Login and Test

1. Open browser: http://localhost:3000
2. Login with any test user (e.g., student1@college.com / password123)
3. Explore the features!

---

## 🎯 Key Features to Test

### As Student:
1. **Mark Attendance** - Mark for today or prior 5 days
2. **View Live Location** - See bus on map (requires driver to update location)
3. **Submit Gate Pass** - For hostel students only

### As Driver:
1. **View Students by Stop** - See attendance status
2. **Update Location** - Click "Update Now" button (grant location permission)
3. **Red Stops** - Stops where all students are absent

### As Warden:
1. **Approve Gate Passes** - Required for hostel student seat allocation
2. **Allocate Seats** - Assign students to buses

### As Admin:
1. **Add Bus** - Create new buses
2. **Add Stop** - Create new stops with GPS coordinates
3. **View Attendance Summary** - See attendance by stops

---

## 🐛 Troubleshooting

### MongoDB Connection Error?
- Check your password in `.env` file
- Whitelist your IP in MongoDB Atlas (or use 0.0.0.0/0 for testing)

### Port Already in Use?
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

### Location Not Working?
- Grant browser location permission
- Use Chrome or Firefox
- Must be on localhost or HTTPS

---

## 📚 Documentation

- **SETUP_GUIDE.md** - Complete setup instructions
- **FEATURES.md** - All features list
- **TESTING_GUIDE.md** - How to test each feature
- **API_DOCUMENTATION.md** - API endpoints reference

---

## ✅ Success Checklist

- [ ] `.env` file created with correct MongoDB password
- [ ] Dependencies installed (`npm install` in root and client)
- [ ] Database seeded (`npm run seed`)
- [ ] Application running (`npm run dev:full`)
- [ ] Can login at http://localhost:3000
- [ ] Can mark attendance as student
- [ ] Can update location as driver
- [ ] Can approve gate pass as warden
- [ ] Can add bus/stop as admin

---

## 🎉 You're All Set!

The application is now running with all features:
- ✅ 4 User Roles (Student, Driver, Warden, Admin)
- ✅ Attendance Marking (today + prior 5 days)
- ✅ Live Location Tracking (MANDATORY)
- ✅ Gate Pass System
- ✅ Seat Allocation with Priority
- ✅ Red-Marked Stops for Drivers
- ✅ Admin Dashboard with Statistics

**Need Help?** Check the documentation files or test using the credentials above!

---

**Happy Tracking! 🚌📍**
