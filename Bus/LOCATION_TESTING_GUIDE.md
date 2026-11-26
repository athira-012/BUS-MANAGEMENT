# Live Location Testing Guide

## Overview
The live location feature allows drivers to share their real-time location with students. Students can view the bus location on a map.

## Testing Requirements

### You Need TWO Separate Browser Sessions:

1. **Driver Session** - To update location
2. **Student Session** - To view location

---

## Testing Steps

### Option 1: Two Different Browsers
- **Browser 1 (Chrome)**: Login as Driver
- **Browser 2 (Firefox/Edge)**: Login as Student

### Option 2: Incognito/Private Window
- **Normal Window**: Login as Driver
- **Incognito/Private Window**: Login as Student

### Option 3: Two Different Devices
- **Device 1 (Laptop)**: Login as Driver
- **Device 2 (Phone/Tablet)**: Login as Student

---

## Step-by-Step Testing Process

### Step 1: Setup Driver Account
1. Login as **Admin**
2. Create a **Driver** account
3. Create a **Bus** and assign it to the driver
4. Add **Stops** to the bus route

### Step 2: Setup Student Account
1. Register as **Student** with a preferred stop
2. Login as **Admin** and approve the bus allocation request
3. Assign the student to the same bus as the driver

### Step 3: Test Location Update (Driver Side)
1. **Open Browser 1** (or Device 1)
2. Login as **Driver**
3. Go to Driver Dashboard
4. You'll see "Location Tracking" card
5. Browser will ask for location permission - **Click Allow**
6. Click "Update Now" button to manually update location
7. Location is automatically sent to server every time it changes

### Step 4: View Location (Student Side)
1. **Open Browser 2** (or Device 2) - DIFFERENT from driver session
2. Login as **Student**
3. Go to Student Dashboard
4. Click "View Live Location" or navigate to Live Location page
5. You should see:
   - Bus information
   - Driver details
   - Live map with bus marker
   - Last updated timestamp
6. Click "Refresh Location" to get latest position

---

## Important Notes

### ✅ Location Updates
- Driver's location updates **automatically** when they move
- Students can **manually refresh** to see latest location
- Location auto-refreshes every **30 seconds** on student side

### 🔴 Stops with No Students
- Driver dashboard now shows stops with **NO present students at the TOP in RED**
- These stops can be skipped by the driver
- Helps optimize the route

### 📱 Browser Location Permission
- Both driver and student browsers need location permission
- Driver: To send location
- Student: Optional (only if you want to see their location too)

### 🌐 Testing Locally
If testing on localhost:
- Use `http://localhost:3000` (not 127.0.0.1)
- Some browsers restrict geolocation on non-HTTPS
- For production, use HTTPS

---

## Troubleshooting

### "Location Not Available"
- Driver hasn't updated location yet
- Driver denied location permission
- Driver's browser doesn't support geolocation

### "Bus Not Assigned"
- Admin hasn't allocated bus to student
- Check bus allocation requests in admin panel

### Location Not Updating
- Check if driver's location tracking is enabled
- Verify driver clicked "Allow" for location permission
- Try manual "Update Now" button on driver side
- Check network connection

---

## Quick Test Scenario

1. **Admin Login** → Create driver "John" → Create bus "KL-01-1234" → Assign John to bus
2. **Student Registration** → Register as "Alice" with stop "Main Gate"
3. **Admin Login** → Approve Alice's bus allocation → Assign to bus "KL-01-1234"
4. **Browser 1 (Chrome)** → Login as John (driver) → Allow location → Click "Update Now"
5. **Browser 2 (Firefox)** → Login as Alice (student) → Go to Live Location → See John's bus on map
6. **Move Browser 1** (simulate movement) → Location auto-updates
7. **Browser 2** → Click "Refresh Location" → See updated position

---

## Features Implemented

### Driver Dashboard
✅ Automatic location tracking
✅ Manual location update button
✅ Location status indicator
✅ Stops with no present students shown in RED at top
✅ Present/Absent count for each stop

### Student Live Location
✅ Real-time bus location on map
✅ Bus and driver information
✅ Auto-refresh every 30 seconds
✅ Manual refresh button
✅ Last updated timestamp
✅ Bus route stops display

---

## API Endpoints Used

- `PUT /api/driver/location` - Driver updates location
- `GET /api/student/bus-location` - Student fetches bus location
- `GET /api/driver/students` - Get students by stop (sorted with red stops first)

---

## Summary

**YES, you need separate logins** because:
- One session acts as the **driver** (location sender)
- Another session acts as the **student** (location viewer)
- This simulates real-world usage where driver and student are different people

The system is now fully functional with:
1. ✅ Live location tracking
2. ✅ Red stops at top (no students present)
3. ✅ Real-time map updates
4. ✅ Auto and manual refresh
