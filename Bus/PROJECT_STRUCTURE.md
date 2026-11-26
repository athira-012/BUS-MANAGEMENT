# Project Structure

```
Bus/
├── server/                          # Backend (Node.js + Express)
│   ├── config/
│   │   └── db.js                   # MongoDB connection configuration
│   ├── middleware/
│   │   └── auth.js                 # Authentication & authorization middleware
│   ├── models/
│   │   ├── User.js                 # User model (Student, Driver, Warden, Admin)
│   │   ├── Bus.js                  # Bus model
│   │   ├── Stop.js                 # Bus stop model
│   │   ├── Attendance.js           # Attendance model
│   │   └── GatePass.js             # Gate pass model
│   ├── routes/
│   │   ├── auth.js                 # Authentication routes (login, register)
│   │   ├── student.js              # Student-specific routes
│   │   ├── warden.js               # Warden-specific routes
│   │   ├── driver.js               # Driver-specific routes
│   │   └── admin.js                # Admin-specific routes
│   ├── seed.js                     # Database seeder script
│   └── server.js                   # Main server file
│
├── client/                          # Frontend (React)
│   ├── public/
│   │   └── index.html              # HTML template
│   ├── src/
│   │   ├── components/             # Reusable components
│   │   │   ├── Navbar.js
│   │   │   ├── Navbar.css
│   │   │   ├── PrivateRoute.js
│   │   │   └── Loading.js
│   │   ├── context/
│   │   │   └── AuthContext.js      # Authentication context
│   │   ├── pages/
│   │   │   ├── Login.js            # Login page
│   │   │   ├── Register.js         # Registration page
│   │   │   ├── Auth.css            # Auth pages styling
│   │   │   ├── student/
│   │   │   │   ├── StudentDashboard.js
│   │   │   │   ├── StudentDashboard.css
│   │   │   │   ├── StudentProfile.js
│   │   │   │   ├── MarkAttendance.js
│   │   │   │   ├── ViewAttendance.js
│   │   │   │   └── LiveLocation.js
│   │   │   ├── warden/
│   │   │   │   └── WardenDashboard.js
│   │   │   ├── driver/
│   │   │   │   └── DriverDashboard.js
│   │   │   └── admin/
│   │   │       └── AdminDashboard.js
│   │   ├── utils/
│   │   │   ├── api.js              # Axios configuration
│   │   │   └── dateUtils.js        # Date formatting utilities
│   │   ├── App.js                  # Main app component with routing
│   │   ├── index.js                # React entry point
│   │   └── index.css               # Global styles
│   └── package.json                # Frontend dependencies
│
├── .env                             # Environment variables (DO NOT COMMIT)
├── .gitignore                       # Git ignore file
├── package.json                     # Backend dependencies & scripts
├── README.md                        # Full documentation
├── QUICKSTART.md                    # Quick start guide
└── PROJECT_STRUCTURE.md             # This file

```

## Key Files Description

### Backend

**server/server.js**
- Main Express server
- Middleware setup (CORS, JSON parsing)
- Route mounting
- Error handling

**server/config/db.js**
- MongoDB connection using Mongoose
- Connection error handling

**server/middleware/auth.js**
- JWT token verification
- Role-based access control
- User authentication

**server/models/**
- Mongoose schemas and models
- Business logic methods
- Data validation

**server/routes/**
- RESTful API endpoints
- Request validation
- Response formatting

**server/seed.js**
- Populates database with sample data
- Creates test users for all roles
- Sets up buses, stops, and students

### Frontend

**client/src/App.js**
- Main routing configuration
- Role-based route protection
- Dashboard redirects

**client/src/context/AuthContext.js**
- Global authentication state
- Login/logout functions
- User data management

**client/src/components/**
- Reusable UI components
- Navbar with role display
- Private route wrapper
- Loading spinner

**client/src/pages/**
- Page components for each feature
- Role-specific dashboards
- Form handling and validation

**client/src/utils/**
- API client configuration
- Helper functions
- Date formatting utilities

## Data Flow

### Authentication Flow
1. User submits login credentials
2. Backend validates and returns JWT token
3. Token stored in localStorage
4. Token sent with all API requests
5. Backend verifies token and user role

### Attendance Marking Flow
1. Student selects date and status
2. Frontend validates date (today or prior 5 days)
3. API request to backend
4. Backend checks constraints
5. Creates/updates attendance record
6. Returns success/error response

### Gate Pass Approval Flow
1. Hostel student submits gate pass
2. Warden views pending gate passes
3. Warden approves/rejects
4. Student's hasApprovedGatePass flag updated
5. Student can now be allocated bus seat

### Seat Allocation Flow
1. Warden selects student, bus, and stop
2. Backend validates:
   - Student not already assigned
   - Bus has available capacity
   - Hostel student has approved gate pass
3. Updates student record with bus details
4. Returns updated student data

### Live Location Flow
1. Driver's browser requests geolocation
2. Coordinates sent to backend every update
3. Bus location updated in database
4. Students fetch bus location via API
5. Location displayed on Leaflet map

## Database Schema

### Collections

**users**
- Stores all users (students, drivers, wardens, admins)
- Role-based fields
- Password hashing with bcrypt

**buses**
- Bus information and capacity
- Driver assignment
- Route (array of stop IDs)
- Current location coordinates

**stops**
- Stop details and GPS coordinates
- Address information
- Active/inactive status

**attendances**
- Student attendance records
- Date and status (present/absent)
- Bus and stop references
- Unique constraint: one record per student per day

**gatepasses**
- Gate pass requests from hostel students
- Approval status and workflow
- Date range and reason

## API Architecture

### RESTful Endpoints

**Authentication**: `/api/auth/*`
- Public routes for login/register
- Token generation

**Student**: `/api/student/*`
- Protected routes (student role only)
- Profile, attendance, gate pass, location

**Warden**: `/api/warden/*`
- Protected routes (warden role only)
- Gate pass approval, seat allocation

**Driver**: `/api/driver/*`
- Protected routes (driver role only)
- Student lists, location updates

**Admin**: `/api/admin/*`
- Protected routes (admin role only)
- System management, reports

### Middleware Chain
1. CORS middleware
2. JSON body parser
3. Route handler
4. Auth middleware (if protected)
5. Role authorization (if role-specific)
6. Controller function
7. Error handler

## State Management

### Frontend State
- **Global**: AuthContext (user, token, auth functions)
- **Local**: Component state (forms, loading, messages)
- **API**: Axios for HTTP requests

### Backend State
- **Database**: MongoDB (persistent data)
- **Session**: JWT tokens (stateless auth)
- **Memory**: None (stateless server)

## Security Measures

1. **Password Hashing**: bcryptjs with salt rounds
2. **JWT Tokens**: Signed with secret key
3. **Role-Based Access**: Middleware checks user role
4. **Input Validation**: express-validator
5. **CORS**: Configured for frontend origin
6. **Environment Variables**: Sensitive data in .env

## Performance Considerations

1. **Database Indexes**: Unique constraints on email, rollNumber
2. **Pagination**: Limit query results
3. **Selective Population**: Only populate needed fields
4. **Caching**: Browser caching for static assets
5. **Lazy Loading**: React route-based code splitting

## Deployment Checklist

- [ ] Update MongoDB connection string
- [ ] Set strong JWT_SECRET
- [ ] Configure CORS for production domain
- [ ] Enable HTTPS
- [ ] Set NODE_ENV to production
- [ ] Build React app (`npm run build`)
- [ ] Serve React build from Express
- [ ] Set up process manager (PM2)
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up SSL certificate
- [ ] Enable database backups
- [ ] Set up monitoring and logging

## Development Workflow

1. **Backend Development**
   - Create/update models
   - Write API routes
   - Test with Postman/Thunder Client
   - Update documentation

2. **Frontend Development**
   - Create/update components
   - Connect to API
   - Test in browser
   - Style with CSS

3. **Testing**
   - Manual testing of features
   - Test all user roles
   - Test edge cases
   - Cross-browser testing

4. **Deployment**
   - Commit to Git
   - Push to repository
   - Deploy backend to hosting service
   - Deploy frontend to hosting service
   - Test production environment
