import React, { useState, useEffect } from 'react';
import { FileText, CheckCircle, XCircle, Users, Bus as BusIcon } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/dateUtils';
import WardenBusAllocationRequests from './WardenBusAllocationRequests';

const WardenDashboard = () => {
  const [gatePasses, setGatePasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [busRequests, setBusRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('gatepasses');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [allocateForm, setAllocateForm] = useState({
    studentId: '',
    busId: '',
    stopId: '',
    seatNumber: ''
  });
  const [buses, setBuses] = useState([]);
  const [stops, setStops] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      console.log('Fetching warden data...');
      const [gatePassRes, studentsRes, busesRes, stopsRes, busRequestsRes] = await Promise.all([
        api.get('/warden/gatepasses?status=pending'),
        api.get('/warden/students'),
        api.get('/admin/buses'),
        api.get('/admin/stops'),
        api.get('/warden/bus-allocation-requests')
      ]);
      
      console.log('Gate passes response:', gatePassRes.data);
      console.log('Gate passes length:', gatePassRes.data.length);
      
      setGatePasses(gatePassRes.data);
      setStudents(studentsRes.data);
      setBuses(busesRes.data);
      setStops(stopsRes.data);
      setBusRequests(busRequestsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Count students without bus allocation
  const pendingAllocations = students.filter(s => !s.busId).length;

  const handleApprove = async (id) => {
    try {
      console.log('Approving gate pass:', id);
      const response = await api.put(`/warden/gatepass/${id}/approve`);
      console.log('Approval response:', response.data);
      setMessage({ type: 'success', text: 'Gate pass approved successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      fetchData();
    } catch (error) {
      console.error('Approval error:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || error.message || 'Failed to approve gate pass' 
      });
    }
  };

  const handleReject = async (id) => {
    try {
      console.log('Rejecting gate pass:', id);
      const response = await api.put(`/warden/gatepass/${id}/reject`);
      console.log('Rejection response:', response.data);
      setMessage({ type: 'success', text: 'Gate pass rejected' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      fetchData();
    } catch (error) {
      console.error('Rejection error:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || error.message || 'Failed to reject gate pass' 
      });
    }
  };

  const handleAllocateSeat = async (e) => {
    e.preventDefault();
    try {
      await api.post('/warden/allocate-seat', allocateForm);
      setMessage({ type: 'success', text: 'Seat allocated successfully!' });
      setAllocateForm({ studentId: '', busId: '', stopId: '', seatNumber: '' });
      fetchData();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to allocate seat' 
      });
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container">
      <h1 className="mb-3">Warden Dashboard</h1>

      {pendingAllocations > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: '20px' }}>
          <strong>⚠️ {pendingAllocations} Student(s) Waiting for Bus Allocation</strong>
          <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>
            {pendingAllocations} student(s) have registered but not yet assigned to a bus. 
            Please allocate seats in the "Students & Seat Allocation" tab.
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
          <button
            onClick={() => setActiveTab('gatepasses')}
            style={{
              padding: '12px 24px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: 500,
              borderBottom: activeTab === 'gatepasses' ? '3px solid #3b82f6' : 'none',
              color: activeTab === 'gatepasses' ? '#3b82f6' : '#6b7280',
              position: 'relative'
            }}
          >
            <FileText size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Gate Passes
            {gatePasses.length > 0 && (
              <span style={{
                marginLeft: '8px',
                backgroundColor: '#ef4444',
                color: 'white',
                borderRadius: '12px',
                padding: '2px 8px',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                {gatePasses.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('busrequests')}
            style={{
              padding: '12px 24px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: 500,
              borderBottom: activeTab === 'busrequests' ? '3px solid #3b82f6' : 'none',
              color: activeTab === 'busrequests' ? '#3b82f6' : '#6b7280',
              position: 'relative'
            }}
          >
            <BusIcon size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Bus Requests
            {busRequests.length > 0 && (
              <span style={{
                marginLeft: '8px',
                backgroundColor: '#ef4444',
                color: 'white',
                borderRadius: '12px',
                padding: '2px 8px',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                {busRequests.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('students')}
            style={{
              padding: '12px 24px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: 500,
              borderBottom: activeTab === 'students' ? '3px solid #3b82f6' : 'none',
              color: activeTab === 'students' ? '#3b82f6' : '#6b7280'
            }}
          >
            <Users size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Students
          </button>
        </div>
      </div>

      {activeTab === 'busrequests' && (
        <WardenBusAllocationRequests />
      )}

      {activeTab === 'gatepasses' && (
        <div className="card">
          <h2 className="mb-2">Pending Gate Pass Approvals</h2>
          {gatePasses.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
              No pending gate passes
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Roll Number</th>
                    <th>Gate Pass #</th>
                    <th>Reason</th>
                    <th>Duration</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {gatePasses.map((gatePass) => (
                    <tr key={gatePass._id}>
                      <td>{gatePass.studentId.name}</td>
                      <td>{gatePass.studentId.rollNumber}</td>
                      <td>{gatePass.gatePassNumber}</td>
                      <td>{gatePass.reason}</td>
                      <td>
                        {formatDate(gatePass.fromDate)} - {formatDate(gatePass.toDate)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            className="btn btn-success"
                            onClick={() => handleApprove(gatePass._id)}
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                          >
                            <CheckCircle size={14} />
                            Approve
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleReject(gatePass._id)}
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                          >
                            <XCircle size={14} />
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'students' && (
        <>
          <div className="card mb-3">
            <h2 className="mb-2">Allocate Bus Seat</h2>
            <form onSubmit={handleAllocateSeat}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Select Student</label>
                  <select
                    value={allocateForm.studentId}
                    onChange={(e) => setAllocateForm({ ...allocateForm, studentId: e.target.value })}
                    required
                  >
                    <option value="">Choose a student</option>
                    {students.filter(s => !s.busId).map(student => (
                      <option key={student._id} value={student._id}>
                        {student.name} - {student.rollNumber} 
                        {student.isHostelStudent ? ' (Hostel)' : ' (Day Scholar)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Select Bus</label>
                  <select
                    value={allocateForm.busId}
                    onChange={(e) => setAllocateForm({ ...allocateForm, busId: e.target.value })}
                    required
                  >
                    <option value="">Choose a bus</option>
                    {buses.map(bus => (
                      <option key={bus._id} value={bus._id}>
                        {bus.busNumber} - {bus.busName} ({bus.availableSeats} seats available)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Select Stop</label>
                  <select
                    value={allocateForm.stopId}
                    onChange={(e) => setAllocateForm({ ...allocateForm, stopId: e.target.value })}
                    required
                  >
                    <option value="">Choose a stop</option>
                    {stops.map(stop => (
                      <option key={stop._id} value={stop._id}>
                        {stop.stopName} ({stop.stopCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Seat Number (Optional)</label>
                  <input
                    type="text"
                    value={allocateForm.seatNumber}
                    onChange={(e) => setAllocateForm({ ...allocateForm, seatNumber: e.target.value })}
                    placeholder="Auto-assigned if empty"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary">
                Allocate Seat
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="mb-2">All Students</h2>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Roll Number</th>
                    <th>Type</th>
                    <th>Gate Pass</th>
                    <th>Bus</th>
                    <th>Stop</th>
                    <th>Seat</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td>{student.name}</td>
                      <td>{student.rollNumber}</td>
                      <td>
                        <span className={`badge ${student.isHostelStudent ? 'badge-info' : 'badge-success'}`}>
                          {student.isHostelStudent ? 'Hostel' : 'Day Scholar'}
                        </span>
                      </td>
                      <td>
                        {student.isHostelStudent && (
                          <span className={`badge ${student.hasApprovedGatePass ? 'badge-success' : 'badge-warning'}`}>
                            {student.hasApprovedGatePass ? 'Approved' : 'Pending'}
                          </span>
                        )}
                      </td>
                      <td>{student.busId ? `${student.busId.busNumber}` : 'Not Assigned'}</td>
                      <td>{student.stopId?.stopName || 'N/A'}</td>
                      <td>{student.seatNumber || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WardenDashboard;
