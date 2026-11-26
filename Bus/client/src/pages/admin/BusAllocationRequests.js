import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Bus as BusIcon, MapPin, User, AlertCircle } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/dateUtils';

const BusAllocationRequests = () => {
  const [requests, setRequests] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [customBusId, setCustomBusId] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [requestsRes, busesRes] = await Promise.all([
        api.get('/admin/bus-allocation-requests?status=pending'),
        api.get('/admin/buses')
      ]);
      
      setRequests(requestsRes.data);
      setBuses(busesRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId, useSuggested = true) => {
    try {
      const payload = {};
      
      if (!useSuggested && customBusId) {
        payload.busId = customBusId;
      }

      await api.put(`/admin/bus-allocation-requests/${requestId}/approve`, payload);
      setMessage({ type: 'success', text: 'Bus allocation approved successfully!' });
      setSelectedRequest(null);
      setCustomBusId('');
      fetchData();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to approve allocation' 
      });
    }
  };

  const handleReject = async (requestId) => {
    try {
      await api.put(`/admin/bus-allocation-requests/${requestId}/reject`, {
        remarks: 'Rejected by admin'
      });
      setMessage({ type: 'success', text: 'Bus allocation request rejected' });
      fetchData();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to reject allocation' 
      });
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container">
      <h1 className="mb-3">Bus Allocation Requests</h1>

      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      {requests.length === 0 ? (
        <div className="card text-center" style={{ padding: '40px' }}>
          <CheckCircle size={48} style={{ margin: '0 auto 16px', color: '#10b981' }} />
          <h2>No Pending Requests</h2>
          <p style={{ color: '#6b7280', marginTop: '8px' }}>
            All bus allocation requests have been processed!
          </p>
        </div>
      ) : (
        <div className="card">
          <h2 className="mb-2">
            <AlertCircle size={24} style={{ marginRight: '8px', verticalAlign: 'middle', color: '#f59e0b' }} />
            {requests.length} Pending Allocation Request(s)
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
            {requests.map((request) => (
              <div
                key={request._id}
                style={{
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '20px',
                  backgroundColor: 'white'
                }}
              >
                {/* Student Info */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '18px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <User size={20} />
                      {request.studentId?.name || 'Unknown Student'}
                    </h3>
                    <p style={{ fontSize: '14px', color: '#6b7280' }}>
                      Roll: {request.studentId?.rollNumber || 'N/A'} | Email: {request.studentId?.email || 'N/A'}
                    </p>
                    <p style={{ fontSize: '14px', color: '#6b7280' }}>
                      Phone: {request.studentId?.phone || 'N/A'}
                    </p>
                    <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {/* Priority Badge */}
                      <span className={`badge ${request.priority === 'day_scholar' ? 'badge-success' : 'badge-info'}`}>
                        {request.priority === 'day_scholar' ? '⭐ Day Scholar (Priority)' : 'Hostel Student'}
                      </span>
                      
                      {/* Warden Approval Badge */}
                      {request.studentId?.isHostelStudent && (
                        <>
                          {request.status === 'warden_approved' ? (
                            <span className="badge badge-success">
                              ✓ Warden Approved
                            </span>
                          ) : (
                            <span className="badge badge-warning">
                              ⏳ Awaiting Warden Approval
                            </span>
                          )}
                        </>
                      )}
                      
                      {/* Gate Pass Badge */}
                      {request.studentId?.isHostelStudent && (
                        <span 
                          className={`badge ${request.studentId?.hasApprovedGatePass ? 'badge-success' : 'badge-danger'}`}
                        >
                          Gate Pass: {request.studentId?.hasApprovedGatePass ? 'Approved' : 'Not Approved'}
                        </span>
                      )}
                    </div>
                    
                    {/* Warden Approval Info */}
                    {request.wardenApprovedBy && (
                      <div style={{ 
                        marginTop: '8px', 
                        padding: '8px', 
                        backgroundColor: '#d1fae5', 
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}>
                        <strong>Warden Approved by:</strong> {request.wardenApprovedBy.name} on {formatDate(request.wardenApprovedAt)}
                        {request.wardenRemarks && (
                          <div style={{ marginTop: '4px' }}>
                            <strong>Remarks:</strong> {request.wardenRemarks}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280' }}>Requested</p>
                    <p style={{ fontSize: '14px', fontWeight: 'bold' }}>
                      {formatDate(request.requestedAt)}
                    </p>
                  </div>
                </div>

                {/* Stop Info */}
                <div style={{ 
                  padding: '12px', 
                  backgroundColor: '#f3f4f6', 
                  borderRadius: '8px',
                  marginBottom: '16px'
                }}>
                  <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>
                    <MapPin size={16} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    Preferred Stop
                  </p>
                  <p style={{ fontSize: '16px', fontWeight: 'bold' }}>
                    {request.stopId?.stopName || 'Unknown Stop'} ({request.stopId?.stopCode || 'N/A'})
                  </p>
                </div>

                {/* Suggested Bus */}
                {request.suggestedBusId && request.suggestedBusId.busNumber ? (
                  <div style={{ 
                    padding: '12px', 
                    backgroundColor: '#dbeafe', 
                    borderRadius: '8px',
                    marginBottom: '16px',
                    border: '2px solid #3b82f6'
                  }}>
                    <p style={{ fontSize: '14px', color: '#1e40af', marginBottom: '4px', fontWeight: 'bold' }}>
                      <BusIcon size={16} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      ✨ System Suggested Bus
                    </p>
                    <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e3a8a' }}>
                      {request.suggestedBusId.busNumber} - {request.suggestedBusId.busName}
                    </p>
                    <p style={{ fontSize: '14px', color: '#1e40af', marginTop: '4px' }}>
                      Capacity: {request.suggestedBusId.capacity} | 
                      Available Seats: <strong>{request.availableSeats || 0}</strong>
                    </p>
                    <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px', fontStyle: 'italic' }}>
                      This bus serves the student's preferred stop
                    </p>
                  </div>
                ) : (
                  <div style={{ 
                    padding: '12px', 
                    backgroundColor: '#fef3c7', 
                    borderRadius: '8px',
                    marginBottom: '16px'
                  }}>
                    <p style={{ fontSize: '14px', color: '#92400e' }}>
                      ⚠️ No bus currently serves this stop. Please manually assign a bus.
                    </p>
                  </div>
                )}

                {/* Actions */}
                {selectedRequest === request._id ? (
                  <div style={{ 
                    padding: '16px', 
                    backgroundColor: '#f9fafb', 
                    borderRadius: '8px',
                    marginTop: '16px'
                  }}>
                    <h4 style={{ marginBottom: '12px' }}>Choose Action:</h4>
                    
                    {request.suggestedBusId && (
                      <button
                        className="btn btn-success"
                        onClick={() => handleApprove(request._id, true)}
                        style={{ marginRight: '8px', marginBottom: '8px' }}
                      >
                        <CheckCircle size={18} />
                        Approve with Suggested Bus
                      </button>
                    )}
                    
                    <div style={{ marginTop: '12px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                        Or Select Different Bus:
                      </label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <select
                          value={customBusId}
                          onChange={(e) => setCustomBusId(e.target.value)}
                          style={{ flex: 1 }}
                        >
                          <option value="">Choose a bus</option>
                          {buses.map(bus => (
                            <option key={bus._id} value={bus._id}>
                              {bus.busNumber} - {bus.busName} ({bus.availableSeats} seats available)
                            </option>
                          ))}
                        </select>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleApprove(request._id, false)}
                          disabled={!customBusId}
                        >
                          <CheckCircle size={18} />
                          Approve
                        </button>
                      </div>
                    </div>

                    <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleReject(request._id)}
                      >
                        <XCircle size={18} />
                        Reject Request
                      </button>
                      <button
                        className="btn btn-secondary"
                        onClick={() => {
                          setSelectedRequest(null);
                          setCustomBusId('');
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    className="btn btn-primary"
                    onClick={() => setSelectedRequest(request._id)}
                  >
                    Process Request
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BusAllocationRequests;
