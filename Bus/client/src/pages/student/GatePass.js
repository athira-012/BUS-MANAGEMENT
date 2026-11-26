import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, CheckCircle, XCircle, Clock } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/dateUtils';

const GatePass = () => {
  const navigate = useNavigate();
  const [gatePasses, setGatePasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    gatePassNumber: '',
    reason: '',
    fromDate: '',
    toDate: ''
  });

  useEffect(() => {
    fetchGatePasses();
  }, []);

  const fetchGatePasses = async () => {
    try {
      const response = await api.get('/student/gatepass');
      setGatePasses(response.data);
    } catch (error) {
      console.error('Failed to fetch gate passes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/student/gatepass', formData);
      setMessage({ type: 'success', text: 'Gate pass submitted successfully! Waiting for warden approval.' });
      setFormData({ gatePassNumber: '', reason: '', fromDate: '', toDate: '' });
      setShowForm(false);
      fetchGatePasses();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to submit gate pass' 
      });
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container">
      <button className="btn btn-secondary mb-3" onClick={() => navigate('/student')}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <h1 className="mb-3">Gate Pass Management</h1>

      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="card mb-3">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2 style={{ margin: 0 }}>Submit Gate Pass</h2>
            <p style={{ color: '#6b7280', marginTop: '4px', fontSize: '14px' }}>
              Hostel students must submit and get gate pass approved before bus allocation
            </p>
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            <FileText size={18} />
            {showForm ? 'Cancel' : 'New Gate Pass'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ 
            padding: '20px', 
            backgroundColor: '#f9fafb', 
            borderRadius: '8px',
            marginTop: '16px'
          }}>
            <div className="grid grid-2">
              <div className="form-group">
                <label>Gate Pass Number *</label>
                <input
                  type="text"
                  value={formData.gatePassNumber}
                  onChange={(e) => setFormData({ ...formData, gatePassNumber: e.target.value })}
                  placeholder="e.g., GP2024001"
                  required
                />
              </div>

              <div className="form-group">
                <label>Reason *</label>
                <input
                  type="text"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="e.g., Home visit, Medical"
                  required
                />
              </div>

              <div className="form-group">
                <label>From Date *</label>
                <input
                  type="date"
                  value={formData.fromDate}
                  onChange={(e) => setFormData({ ...formData, fromDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>To Date *</label>
                <input
                  type="date"
                  value={formData.toDate}
                  onChange={(e) => setFormData({ ...formData, toDate: e.target.value })}
                  min={formData.fromDate}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-success">
              <FileText size={18} />
              Submit Gate Pass
            </button>
          </form>
        )}
      </div>

      <div className="card">
        <h2 className="mb-2">My Gate Pass Applications</h2>
        
        {gatePasses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
            <FileText size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
            <p>No gate pass applications yet</p>
            <p style={{ fontSize: '14px', marginTop: '8px' }}>
              Click "New Gate Pass" above to submit your first application
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Gate Pass #</th>
                  <th>Reason</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Approved By</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {gatePasses.map((gatePass) => (
                  <tr key={gatePass._id}>
                    <td>
                      <strong>{gatePass.gatePassNumber}</strong>
                    </td>
                    <td>{gatePass.reason}</td>
                    <td>
                      <div style={{ fontSize: '13px' }}>
                        <div>{formatDate(gatePass.fromDate)}</div>
                        <div style={{ color: '#6b7280' }}>to</div>
                        <div>{formatDate(gatePass.toDate)}</div>
                      </div>
                    </td>
                    <td>
                      {gatePass.status === 'pending' && (
                        <span className="badge badge-warning" style={{ display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                          <Clock size={14} />
                          Pending
                        </span>
                      )}
                      {gatePass.status === 'approved' && (
                        <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                          <CheckCircle size={14} />
                          Approved
                        </span>
                      )}
                      {gatePass.status === 'rejected' && (
                        <span className="badge badge-danger" style={{ display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                          <XCircle size={14} />
                          Rejected
                        </span>
                      )}
                    </td>
                    <td>
                      {gatePass.approvedBy ? gatePass.approvedBy.name : '-'}
                    </td>
                    <td>
                      {gatePass.remarks || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default GatePass;
