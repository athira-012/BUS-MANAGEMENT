# API Documentation - College Bus Tracker

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected routes require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

---

## 🔐 Authentication Routes

### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@college.com",
  "password": "password123",
  "role": "student",
  "phone": "1234567890",
  "rollNumber": "CS2024001",
  "isHostelStudent": false
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64f5a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "email": "john@college.com",
    "role": "student"
  }
}
```

---

### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@college.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64f5a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "email": "john@college.com",
    "role": "student",
    "isHostelStudent": false,
    "hasApprovedGatePass": false
  }
}
```

---

### Get Current User
```http
GET /auth/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "_id": "64f5a1b2c3d4e5f6a7b8c9d0",
  "name": "John Doe",
  "email": "john@college.com",
  "role": "student",
  "phone": "1234567890",
  "rollNumber": "CS2024001",
  "isHostelStudent": false,
  "busId": {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d1",
    "busNumber": "BUS-001",
    "busName": "Express Route"
  },
  "stopId": {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d2",
    "stopName": "Main Gate",
    "stopCode": "MG-01"
  }
}
```

---

## 👨‍🎓 Student Routes

### Get Student Profile
```http
GET /student/profile
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "_id": "64f5a1b2c3d4e5f6a7b8c9d0",
  "name": "John Doe",
  "email": "john@college.com",
  "role": "student",
  "phone": "1234567890",
  "rollNumber": "CS2024001",
  "isHostelStudent": false,
  "busId": { ... },
  "stopId": { ... },
  "seatNumber": "S12",
  "hasApprovedGatePass": false
}
```

---

### Update Student Profile
```http
PUT /student/profile
```

**Request Body:**
```json
{
  "name": "John Updated",
  "email": "john.new@college.com",
  "phone": "9876543210"
}
```

**Response:**
```json
{
  "_id": "64f5a1b2c3d4e5f6a7b8c9d0",
  "name": "John Updated",
  "email": "john.new@college.com",
  "phone": "9876543210",
  ...
}
```

---

### Mark Attendance
```http
POST /student/attendance
```

**Request Body:**
```json
{
  "date": "2024-01-15",
  "status": "present"
}
```

**Validation:**
- `status`: Must be "present" or "absent"
- `date`: Must be today or within prior 5 days

**Response:**
```json
{
  "message": "Attendance marked successfully",
  "attendance": {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d3",
    "studentId": "64f5a1b2c3d4e5f6a7b8c9d0",
    "date": "2024-01-15T00:00:00.000Z",
    "status": "present",
    "busId": "64f5a1b2c3d4e5f6a7b8c9d1",
    "stopId": "64f5a1b2c3d4e5f6a7b8c9d2",
    "markedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### View Attendance History
```http
GET /student/attendance?startDate=2024-01-01&endDate=2024-01-31&limit=50
```

**Query Parameters:**
- `startDate` (optional): Filter from date
- `endDate` (optional): Filter to date
- `limit` (optional): Number of records (default: 30)

**Response:**
```json
[
  {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d3",
    "studentId": "64f5a1b2c3d4e5f6a7b8c9d0",
    "date": "2024-01-15T00:00:00.000Z",
    "status": "present",
    "busId": {
      "busNumber": "BUS-001",
      "busName": "Express Route"
    },
    "stopId": {
      "stopName": "Main Gate"
    },
    "markedAt": "2024-01-15T10:30:00.000Z"
  }
]
```

---

### Submit Gate Pass
```http
POST /student/gatepass
```

**Request Body:**
```json
{
  "gatePassNumber": "GP-2024-001",
  "reason": "Weekend Home Visit",
  "fromDate": "2024-01-20",
  "toDate": "2024-01-22"
}
```

**Restrictions:**
- Only hostel students can submit
- Gate pass number must be unique

**Response:**
```json
{
  "message": "Gate pass submitted successfully",
  "gatePass": {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d4",
    "studentId": "64f5a1b2c3d4e5f6a7b8c9d0",
    "gatePassNumber": "GP-2024-001",
    "reason": "Weekend Home Visit",
    "fromDate": "2024-01-20T00:00:00.000Z",
    "toDate": "2024-01-22T00:00:00.000Z",
    "status": "pending"
  }
}
```

---

### View Gate Passes
```http
GET /student/gatepass
```

**Response:**
```json
[
  {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d4",
    "gatePassNumber": "GP-2024-001",
    "reason": "Weekend Home Visit",
    "fromDate": "2024-01-20T00:00:00.000Z",
    "toDate": "2024-01-22T00:00:00.000Z",
    "status": "approved",
    "approvedBy": {
      "name": "Warden Name"
    },
    "approvedAt": "2024-01-15T14:00:00.000Z"
  }
]
```

---

### Get Live Bus Location
```http
GET /student/bus-location
```

**Response:**
```json
{
  "bus": {
    "busNumber": "BUS-001",
    "busName": "Express Route",
    "driver": {
      "name": "Driver Name",
      "phone": "9876543210"
    },
    "route": [
      {
        "_id": "64f5a1b2c3d4e5f6a7b8c9d2",
        "stopName": "Main Gate",
        "stopCode": "MG-01",
        "location": {
          "latitude": 10.8505,
          "longitude": 76.2711
        }
      }
    ]
  },
  "currentLocation": {
    "latitude": 10.8505,
    "longitude": 76.2711,
    "lastUpdated": "2024-01-15T15:30:00.000Z"
  }
}
```

---

## 🚗 Driver Routes

### Get Assigned Bus
```http
GET /driver/bus
```

**Response:**
```json
{
  "_id": "64f5a1b2c3d4e5f6a7b8c9d1",
  "busNumber": "BUS-001",
  "busName": "Express Route",
  "capacity": 40,
  "route": [
    {
      "_id": "64f5a1b2c3d4e5f6a7b8c9d2",
      "stopName": "Main Gate",
      "stopCode": "MG-01"
    }
  ],
  "currentLocation": {
    "latitude": 10.8505,
    "longitude": 76.2711,
    "lastUpdated": "2024-01-15T15:30:00.000Z"
  }
}
```

---

### Get Students by Stop
```http
GET /driver/students
```

**Response:**
```json
{
  "bus": {
    "busNumber": "BUS-001",
    "busName": "Express Route",
    "capacity": 40
  },
  "stops": [
    {
      "stopId": "64f5a1b2c3d4e5f6a7b8c9d2",
      "stopName": "Main Gate",
      "stopCode": "MG-01",
      "location": {
        "latitude": 10.8505,
        "longitude": 76.2711
      },
      "students": [
        {
          "id": "64f5a1b2c3d4e5f6a7b8c9d0",
          "name": "John Doe",
          "rollNumber": "CS2024001",
          "seatNumber": "S12",
          "phone": "1234567890",
          "attendanceStatus": "present"
        }
      ],
      "hasAbsentStudents": false
    }
  ],
  "totalStudents": 25
}
```

**Attendance Status Values:**
- `present`: Student marked present
- `absent`: Student marked absent
- `not_marked`: Student hasn't marked attendance

**Stop Marking Logic:**
- If all students at stop are `absent` → `hasAbsentStudents: true` → Display RED
- If some students are `absent` → `hasAbsentStudents: true` → Display ORANGE
- If all students are `present` → `hasAbsentStudents: false` → Display GREEN

---

### Update Bus Location
```http
PUT /driver/location
```

**Request Body:**
```json
{
  "latitude": 10.8505,
  "longitude": 76.2711
}
```

**Response:**
```json
{
  "message": "Location updated successfully",
  "location": {
    "latitude": 10.8505,
    "longitude": 76.2711,
    "lastUpdated": "2024-01-15T15:30:00.000Z"
  }
}
```

---

## 👔 Warden Routes

### Get Gate Passes
```http
GET /warden/gatepasses?status=pending
```

**Query Parameters:**
- `status` (optional): Filter by status (pending/approved/rejected)

**Response:**
```json
[
  {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d4",
    "studentId": {
      "name": "Student Name",
      "email": "student@college.com",
      "rollNumber": "CS2024001",
      "phone": "1234567890"
    },
    "gatePassNumber": "GP-2024-001",
    "reason": "Weekend Home Visit",
    "fromDate": "2024-01-20T00:00:00.000Z",
    "toDate": "2024-01-22T00:00:00.000Z",
    "status": "pending",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
]
```

---

### Approve Gate Pass
```http
PUT /warden/gatepass/:id/approve
```

**Request Body:**
```json
{
  "remarks": "Approved for valid reason"
}
```

**Response:**
```json
{
  "message": "Gate pass approved successfully",
  "gatePass": {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d4",
    "status": "approved",
    "approvedBy": {
      "name": "Warden Name"
    },
    "approvedAt": "2024-01-15T14:00:00.000Z",
    "remarks": "Approved for valid reason"
  }
}
```

---

### Reject Gate Pass
```http
PUT /warden/gatepass/:id/reject
```

**Request Body:**
```json
{
  "remarks": "Invalid reason provided"
}
```

**Response:**
```json
{
  "message": "Gate pass rejected",
  "gatePass": {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d4",
    "status": "rejected",
    "approvedBy": {
      "name": "Warden Name"
    },
    "approvedAt": "2024-01-15T14:00:00.000Z",
    "remarks": "Invalid reason provided"
  }
}
```

---

### Allocate Bus Seat
```http
POST /warden/allocate-seat
```

**Request Body:**
```json
{
  "studentId": "64f5a1b2c3d4e5f6a7b8c9d0",
  "busId": "64f5a1b2c3d4e5f6a7b8c9d1",
  "stopId": "64f5a1b2c3d4e5f6a7b8c9d2",
  "seatNumber": "S12"
}
```

**Validation:**
- Hostel students must have approved gate pass
- Bus must have available capacity
- Seat number is optional (auto-assigned if not provided)

**Response:**
```json
{
  "message": "Seat allocated successfully",
  "student": {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "busId": {
      "busNumber": "BUS-001",
      "busName": "Express Route"
    },
    "stopId": {
      "stopName": "Main Gate"
    },
    "seatNumber": "S12"
  }
}
```

---

### Get All Students
```http
GET /warden/students?isHostelStudent=true&hasApprovedGatePass=false
```

**Query Parameters:**
- `isHostelStudent` (optional): Filter by student type (true/false)
- `hasApprovedGatePass` (optional): Filter by gate pass status (true/false)

**Response:**
```json
[
  {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "email": "john@college.com",
    "rollNumber": "CS2024001",
    "isHostelStudent": false,
    "hasApprovedGatePass": false,
    "busId": {
      "busNumber": "BUS-001",
      "busName": "Express Route"
    },
    "stopId": {
      "stopName": "Main Gate"
    },
    "seatNumber": "S12"
  }
]
```

---

## 🔐 Admin Routes

### Add Bus
```http
POST /admin/bus
```

**Request Body:**
```json
{
  "busNumber": "BUS-001",
  "busName": "Express Route",
  "capacity": 40,
  "driverId": "64f5a1b2c3d4e5f6a7b8c9d5",
  "route": ["64f5a1b2c3d4e5f6a7b8c9d2"]
}
```

**Response:**
```json
{
  "message": "Bus added successfully",
  "bus": {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d1",
    "busNumber": "BUS-001",
    "busName": "Express Route",
    "capacity": 40,
    "driverId": {
      "name": "Driver Name",
      "phone": "9876543210"
    },
    "route": [...]
  }
}
```

---

### Get All Buses
```http
GET /admin/buses
```

**Response:**
```json
[
  {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d1",
    "busNumber": "BUS-001",
    "busName": "Express Route",
    "capacity": 40,
    "studentCount": 25,
    "availableSeats": 15,
    "driverId": {
      "name": "Driver Name"
    },
    "isActive": true
  }
]
```

---

### Add Stop
```http
POST /admin/stop
```

**Request Body:**
```json
{
  "stopName": "Main Gate",
  "stopCode": "MG-01",
  "latitude": 10.8505,
  "longitude": 76.2711,
  "address": "College Main Gate, City"
}
```

**Response:**
```json
{
  "message": "Stop added successfully",
  "stop": {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d2",
    "stopName": "Main Gate",
    "stopCode": "MG-01",
    "location": {
      "latitude": 10.8505,
      "longitude": 76.2711
    },
    "address": "College Main Gate, City",
    "isActive": true
  }
}
```

---

### Get All Stops
```http
GET /admin/stops
```

**Response:**
```json
[
  {
    "_id": "64f5a1b2c3d4e5f6a7b8c9d2",
    "stopName": "Main Gate",
    "stopCode": "MG-01",
    "location": {
      "latitude": 10.8505,
      "longitude": 76.2711
    },
    "address": "College Main Gate, City",
    "studentCount": 15,
    "isActive": true
  }
]
```

---

### Get Attendance Summary
```http
GET /admin/attendance-summary?date=2024-01-15&stopId=64f5a1b2c3d4e5f6a7b8c9d2
```

**Query Parameters:**
- `date` (optional): Filter by date (default: today)
- `stopId` (optional): Filter by specific stop
- `busId` (optional): Filter by specific bus

**Response:**
```json
{
  "date": "2024-01-15T00:00:00.000Z",
  "totalRecords": 50,
  "summary": [
    {
      "stop": {
        "id": "64f5a1b2c3d4e5f6a7b8c9d2",
        "name": "Main Gate",
        "code": "MG-01"
      },
      "present": 12,
      "absent": 3,
      "students": [
        {
          "id": "64f5a1b2c3d4e5f6a7b8c9d0",
          "name": "John Doe",
          "rollNumber": "CS2024001",
          "status": "present",
          "bus": {
            "number": "BUS-001",
            "name": "Express Route"
          }
        }
      ]
    }
  ]
}
```

---

### Get Dashboard Statistics
```http
GET /admin/dashboard-stats
```

**Response:**
```json
{
  "totalStudents": 150,
  "totalDrivers": 5,
  "totalBuses": 5,
  "totalStops": 10,
  "todayAttendance": {
    "total": 120,
    "present": 100,
    "absent": 20,
    "notMarked": 30
  }
}
```

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "message": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "message": "No authentication token, access denied"
}
```

### 403 Forbidden
```json
{
  "message": "Access denied. Insufficient permissions."
}
```

### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

### 500 Server Error
```json
{
  "message": "Server error",
  "error": "Detailed error message (development only)"
}
```

---

## 📝 Notes

- All dates are in ISO 8601 format
- All timestamps are in UTC
- Token expires in 7 days
- Location coordinates use decimal degrees format
- Attendance can only be marked for today or prior 5 days
- Hostel students require approved gate pass for seat allocation

---

**API Version: 1.0.0**
