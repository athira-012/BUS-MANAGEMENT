# Hostel Student Workflow - Implementation Status

## ✅ Completed Backend Changes

### 1. BusAllocationRequest Model Updated
- Added `wardenApproved` field
- Added `wardenApprovedBy` reference
- Added `wardenApprovedAt` timestamp
- Added `wardenRemarks` field
- Added `priority` field (day_scholar/hostel)
- Updated status enum: 'pending', 'warden_approved', 'approved', 'rejected', 'warden_rejected'

### 2. Warden Routes Added
**File**: `server/routes/warden.js`

New endpoints:
- `GET /api/warden/bus-allocation-requests` - Get hostel student requests
- `PUT /api/warden/bus-allocation-requests/:id/approve` - Warden approves request
- `PUT /api/warden/bus-allocation-requests/:id/reject` - Warden rejects request

## 🔄 Remaining Tasks

### 1. Update Admin Routes
**File**: `server/routes/admin.js`
- Modify `GET /api/admin/bus-allocation-requests` to show:
  - Day scholar requests (status: 'pending')
  - Hostel requests (status: 'warden_approved')
- Update `PUT /api/admin/bus-allocation-requests/:id/approve` to:
  - Check if hostel student has warden approval
  - Prioritize day scholars over hostel students
  - Check remaining seats after day scholar allocation

### 2. Update Registration Flow
**File**: `server/routes/auth.js`
- Set `priority` field when creating BusAllocationRequest
- If hostel student: priority = 'hostel'
- If day scholar: priority = 'day_scholar'

### 3. Create Warden Dashboard Frontend
**New Files Needed**:
- `client/src/pages/warden/WardenDashboard.js`
- `client/src/pages/warden/BusAllocationRequests.js`

Features:
- View hostel student bus allocation requests
- Approve/Reject requests
- View gate pass requests (already exists)

### 4. Update Admin Dashboard
**File**: `client/src/pages/admin/BusAllocationRequests.js`
- Show both day scholar and warden-approved hostel requests
- Display warden approval status
- Show priority badge (Day Scholar/Hostel)

### 5. Implement Seat Reduction Logic
**Files**: 
- `server/routes/admin.js`
- `server/models/Bus.js`

Logic:
- Calculate available seats dynamically
- Consider daily attendance when showing available seats
- Reduce capacity based on present students each day

## 📋 Workflow Summary

### For Day Scholar Students:
1. Student registers → Request created (status: 'pending')
2. Admin sees request immediately
3. Admin approves → Bus allocated

### For Hostel Students:
1. Student registers → Request created (status: 'pending')
2. **Warden sees request first**
3. Warden checks gate pass approval
4. Warden approves → Request status: 'warden_approved'
5. **Admin sees warden-approved request**
6. Admin allocates bus (only if seats remain after day scholars)
7. Admin approves → Bus allocated

## 🎯 Priority Rules

1. **Day scholars get priority** for bus seats
2. **Hostel students** can only be allocated if:
   - Gate pass is approved
   - Warden has approved the request
   - Seats remain after day scholar allocation

## 📊 Seat Management

### Current Implementation:
- Static capacity check
- Count students assigned to bus

### Needed Implementation:
- Dynamic seat availability
- Consider daily attendance
- Show "effective capacity" based on regular attendance
- Reduce available seats when students mark present

## 🔧 Next Steps to Complete

1. Update admin allocation endpoint (10 min)
2. Update registration to set priority (5 min)
3. Create warden dashboard pages (30 min)
4. Update admin UI to show priorities (15 min)
5. Implement dynamic seat calculation (20 min)

**Total Estimated Time**: ~1.5 hours

## 🚀 Testing Checklist

- [ ] Hostel student registers
- [ ] Request appears in warden dashboard
- [ ] Warden approves request
- [ ] Request appears in admin dashboard with warden approval
- [ ] Admin allocates bus to hostel student
- [ ] Day scholar requests bypass warden approval
- [ ] Seat capacity is enforced
- [ ] Priority is respected (day scholars first)
