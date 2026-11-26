import React, { useState, useEffect } from 'react';
import { BarChart3, Bus, MapPin, Users, Plus, ClipboardList } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/dateUtils';
import BusAllocationRequests from './BusAllocationRequests';
import ViewDrivers from './ViewDrivers';
import ViewStudents from './ViewStudents';
import AttendanceReport from './AttendanceReport';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [buses, setBuses] = useState([]);
  const [stops, setStops] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [busForm, setBusForm] = useState({
    busNumber: '',
    busName: '',
    capacity: ''
  });

  const [stopForm, setStopForm] = useState({
    stopName: '',
    stopCode: '',
    latitude: '',
    longitude: '',
    address: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, busesRes, stopsRes, attendanceRes, requestsRes] = await Promise.all([
        api.get('/admin/dashboard-stats'),
        api.get('/admin/buses'),
        api.get('/admin/stops'),
        api.get('/admin/attendance-summary'),
        api.get('/admin/bus-allocation-requests?status=pending')
      ]);
      
      setStats(statsRes.data);
      setBuses(busesRes.data);
      setStops(stopsRes.data);
      setAttendanceSummary(attendanceRes.data.summary);
      setPendingRequests(requestsRes.data.length);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBus = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/bus', busForm);
      setMessage({ type: 'success', text: 'Bus added successfully!' });
      setBusForm({ busNumber: '', busName: '', capacity: '' });
      fetchData();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to add bus' 
      });
    }
  };

  const handleAddStop = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/stop', stopForm);
      setMessage({ type: 'success', text: 'Stop added successfully!' });
      setStopForm({ stopName: '', stopCode: '', latitude: '', longitude: '', address: '' });
      fetchData();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to add stop' 
      });
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container">
      <h1 className="mb-3">Admin Dashboard</h1>

      {pendingRequests > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: '20px' }}>
          <strong>⚠️ {pendingRequests} Bus Allocation Request(s) Pending</strong>
          <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>
            {pendingRequests} student(s) have registered and are waiting for bus allocation approval. 
            Click the "Bus Allocation" tab to review and approve requests.
          </p>
        </div>
      )}

      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="card mb-3">
        <div style={{ display: 'flex', gap: '16px', borderBottom: '2px solid #e5e7eb', flexWrap: 'wrap' }}>
          {['overview', 'allocation', 'students', 'drivers', 'buses', 'stops', 'attendance', 'reports'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '12px 24px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontWeight: 500,
                borderBottom: activeTab === tab ? '3px solid #3b82f6' : 'none',
                color: activeTab === tab ? '#3b82f6' : '#6b7280',
                textTransform: 'capitalize',
                position: 'relative'
              }}
            >
              {tab === 'allocation' && pendingRequests > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '4px',
                  right: '4px',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold'
                }}>
                  {pendingRequests}
                </span>
              )}
              {tab === 'allocation' ? 'Bus Allocation' : tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'allocation' && (
        <BusAllocationRequests />
      )}

      {activeTab === 'students' && (
        <ViewStudents />
      )}

      {activeTab === 'drivers' && (
        <ViewDrivers />
      )}

      {activeTab === 'reports' && (
        <AttendanceReport />
      )}

      {activeTab === 'overview' && stats && (
        <>
          <div className="grid grid-4 mb-3">
            <div className="card" style={{ borderTop: '4px solid #3b82f6' }}>
              <h3 style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
                Total Students
              </h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937' }}>
                {stats.totalStudents}
              </p>
            </div>

            <div className="card" style={{ borderTop: '4px solid #10b981' }}>
              <h3 style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
                Total Buses
              </h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937' }}>
                {stats.totalBuses}
              </p>
            </div>

            <div className="card" style={{ borderTop: '4px solid #f59e0b' }}>
              <h3 style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
                Total Stops
              </h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937' }}>
                {stats.totalStops}
              </p>
            </div>

            <div className="card" style={{ borderTop: '4px solid #8b5cf6' }}>
              <h3 style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
                Total Drivers
              </h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937' }}>
                {stats.totalDrivers}
              </p>
            </div>
          </div>

          <div className="card">
            <h2 className="mb-2">Today's Attendance Overview</h2>
            <div className="grid grid-3">
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <p style={{ color: '#6b7280', marginBottom: '8px' }}>Present</p>
                <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#10b981' }}>
                  {stats.todayAttendance.present}
                </p>
              </div>
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <p style={{ color: '#6b7280', marginBottom: '8px' }}>Absent</p>
                <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#ef4444' }}>
                  {stats.todayAttendance.absent}
                </p>
              </div>
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <p style={{ color: '#6b7280', marginBottom: '8px' }}>Not Marked</p>
                <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#f59e0b' }}>
                  {stats.todayAttendance.notMarked}
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'buses' && (
        <>
          <div className="card mb-3">
            <h2 className="mb-2">
              <Plus size={24} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Add New Bus
            </h2>
            <form onSubmit={handleAddBus}>
              <div className="grid grid-3">
                <div className="form-group">
                  <label>Bus Number</label>
                  <input
                    type="text"
                    value={busForm.busNumber}
                    onChange={(e) => setBusForm({ ...busForm, busNumber: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Bus Name</label>
                  <input
                    type="text"
                    value={busForm.busName}
                    onChange={(e) => setBusForm({ ...busForm, busName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Capacity</label>
                  <input
                    type="number"
                    value={busForm.capacity}
                    onChange={(e) => setBusForm({ ...busForm, capacity: e.target.value })}
                    required
                    min="1"
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                <Plus size={18} />
                Add Bus
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="mb-2">All Buses</h2>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Bus Number</th>
                    <th>Bus Name</th>
                    <th>Capacity</th>
                    <th>Students</th>
                    <th>Available Seats</th>
                    <th>Driver</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {buses.map((bus) => (
                    <tr key={bus._id}>
                      <td>{bus.busNumber}</td>
                      <td>{bus.busName}</td>
                      <td>{bus.capacity}</td>
                      <td>{bus.studentCount}</td>
                      <td>{bus.availableSeats}</td>
                      <td>{bus.driverId?.name || 'Not Assigned'}</td>
                      <td>
                        <span className={`badge ${bus.isActive ? 'badge-success' : 'badge-danger'}`}>
                          {bus.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'stops' && (
        <>
          <div className="card mb-3">
            <h2 className="mb-2">
              <Plus size={24} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Add New Stop
            </h2>
            <form onSubmit={handleAddStop}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Stop Name</label>
                  <input
                    type="text"
                    value={stopForm.stopName}
                    onChange={(e) => setStopForm({ ...stopForm, stopName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Stop Code</label>
                  <input
                    type="text"
                    value={stopForm.stopCode}
                    onChange={(e) => setStopForm({ ...stopForm, stopCode: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Latitude</label>
                  <input
                    type="number"
                    step="any"
                    value={stopForm.latitude}
                    onChange={(e) => setStopForm({ ...stopForm, latitude: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Longitude</label>
                  <input
                    type="number"
                    step="any"
                    value={stopForm.longitude}
                    onChange={(e) => setStopForm({ ...stopForm, longitude: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Address</label>
                  <input
                    type="text"
                    value={stopForm.address}
                    onChange={(e) => setStopForm({ ...stopForm, address: e.target.value })}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                <Plus size={18} />
                Add Stop
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="mb-2">All Stops</h2>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Stop Name</th>
                    <th>Stop Code</th>
                    <th>Location</th>
                    <th>Students</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stops.map((stop) => (
                    <tr key={stop._id}>
                      <td>{stop.stopName}</td>
                      <td>{stop.stopCode}</td>
                      <td>
                        {stop.location.latitude.toFixed(4)}, {stop.location.longitude.toFixed(4)}
                      </td>
                      <td>{stop.studentCount}</td>
                      <td>
                        <span className={`badge ${stop.isActive ? 'badge-success' : 'badge-danger'}`}>
                          {stop.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'attendance' && (
        <div className="card">
          <h2 className="mb-2">
            <BarChart3 size={24} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Attendance Summary by Stops (Today)
          </h2>
          {attendanceSummary.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
              No attendance records for today
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {attendanceSummary.map((stopData) => (
                <div
                  key={stopData.stop.id}
                  style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '16px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', marginBottom: '4px' }}>
                        {stopData.stop.name}
                      </h3>
                      <p style={{ fontSize: '12px', color: '#6b7280' }}>
                        {stopData.stop.code}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <span className="badge badge-success">
                        Present: {stopData.present}
                      </span>
                      <span className="badge badge-danger">
                        Absent: {stopData.absent}
                      </span>
                    </div>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Roll Number</th>
                          <th>Status</th>
                          <th>Bus</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stopData.students.map((student) => (
                          <tr key={student.id}>
                            <td>{student.name}</td>
                            <td>{student.rollNumber}</td>
                            <td>
                              <span className={`badge ${student.status === 'present' ? 'badge-success' : 'badge-danger'}`}>
                                {student.status}
                              </span>
                            </td>
                            <td>
                              {student.bus ? `${student.bus.number} - ${student.bus.name}` : 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
