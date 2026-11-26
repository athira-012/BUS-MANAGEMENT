import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, User, MapPin, AlertCircle } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/dateUtils';

const WardenBusAllocationRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/warden/bus-allocation-requests');
      setRequests(response.data);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    try {
      await api.put(`/warden/bus-allocation-requests/${requestId}/approve`, { remarks });
      setMessage({ type: 'success', text: 'Request approved! Admin can now allocate the bus.' });
      setSelectedRequest(null);
      setRemarks('');
      fetchRequests();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to approve request' 
      });
    }
  };

  const handleReject = async (requestId) => {
    try {
      await api.put(`/warden/bus-allocation-requests/${requestId}/reject`, { remarks });
      setMessage({ type: 'success', text: 'Request rejected' });
      setSelectedRequest(null);
      setRemarks('');
      fetchRequests();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to reject request' 
      });
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="card">
      <h2 className="mb-2">
        <AlertCircle size={24} style={{ marginRight: '8px', verticalAlign: 'middle', color: '#f59e0b' }} />
        Hostel Student Bus Allocation Requests
      </h2>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ marginTop: '16px' }}>
          {message.text}
        </div>
      )}

      <p style={{ color: '#6b7280', marginBottom: '20px', marginTop: '12px' }}>
        Review and approve bus allocation requests from hostel students. Only students with approved gate passes can be approved.
      </p>

      {requests.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <CheckCircle size={48} style={{ margin: '0 auto 16px', color: '#10b981' }} />
          <h3>No Pending Requests</h3>
          <p style={{ color: '#6b7280', marginTop: '8px' }}>
            All hostel student bus allocation requests have been processed!
          </p>
        </div>
      ) : (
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
                  <div style={{ marginTop: '8px' }}>
                    <span className="badge badge-info">
                      Hostel Student
                    </span>
                    <span 
                      className={`badge ${request.studentId?.hasApprovedGatePass ? 'badge-success' : 'badge-danger'}`}
                      style={{ marginLeft: '8px' }}
                    >
                      Gate Pass: {request.studentId?.hasApprovedGatePass ? 'Approved ✓' : 'Not Approved ✗'}
                    </span>
                  </div>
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

              {/* Gate Pass Warning */}
              {!request.studentId?.hasApprovedGatePass && (
                <div style={{ 
                  padding: '12px', 
                  backgroundColor: '#fef3c7', 
                  borderRadius: '8px',
                  marginBottom: '16px',
                  border: '2px solid #f59e0b'
                }}>
                  <p style={{ fontSize: '14px', color: '#92400e', fontWeight: 'bold' }}>
                    ⚠️ Warning: This student does not have an approved gate pass yet.
                  </p>
                  <p style={{ fontSize: '12px', color: '#92400e', marginTop: '4px' }}>
                    Please approve their gate pass before approving this bus allocation request.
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
                  <h4 style={{ marginBottom: '12px' }}>Review Request:</h4>
                  
                  <div className="form-group">
                    <label>Remarks (Optional)</label>
                    <textarea
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Add any comments or notes..."
                      rows="3"
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                    <button
                      className="btn btn-success"
                      onClick={() => handleApprove(request._id)}
                      disabled={!request.studentId?.hasApprovedGatePass}
                    >
                      <CheckCircle size={18} />
                      Approve Request
                    </button>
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
                        setRemarks('');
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
                  Review Request
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WardenBusAllocationRequests;
