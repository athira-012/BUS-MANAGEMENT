import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import api from '../../utils/api';
import { getLast5Days, formatDate, getDateLabel, formatDateForInput } from '../../utils/dateUtils';

const MarkAttendance = () => {
  const [selectedDate, setSelectedDate] = useState(formatDateForInput(new Date()));
  const [status, setStatus] = useState('present');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const navigate = useNavigate();
  const availableDates = getLast5Days();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await api.post('/student/attendance', {
        date: selectedDate,
        status
      });
      setMessage({ 
        type: 'success', 
        text: `Attendance marked as ${status} for ${formatDate(selectedDate)}` 
      });
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to mark attendance';
      const requiresAllocation = error.response?.data?.requiresBusAllocation;
      
      setMessage({ 
        type: 'error', 
        text: errorMessage
      });

      // Show additional info if bus not assigned
      if (requiresAllocation) {
        setTimeout(() => {
          setMessage({ 
            type: 'warning', 
            text: 'Your bus seat allocation is pending. Please contact the warden or check your profile for updates.' 
          });
        }, 3000);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <button className="btn btn-secondary mb-3" onClick={() => navigate('/student')}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 className="mb-2">Mark Attendance</h1>
        <p className="mb-3" style={{ color: '#6b7280' }}>
          You can mark attendance for today or any of the prior 5 days
        </p>

        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Date</label>
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              required
            >
              {availableDates.map((date, index) => (
                <option key={index} value={formatDateForInput(date)}>
                  {getDateLabel(date)} - {formatDate(date)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Attendance Status</label>
            <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
              <label 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  padding: '16px',
                  border: `2px solid ${status === 'present' ? '#10b981' : '#e5e7eb'}`,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  flex: 1,
                  backgroundColor: status === 'present' ? '#d1fae5' : 'white'
                }}
              >
                <input
                  type="radio"
                  name="status"
                  value="present"
                  checked={status === 'present'}
                  onChange={(e) => setStatus(e.target.value)}
                  style={{ cursor: 'pointer' }}
                />
                <CheckCircle size={20} color="#10b981" />
                <span style={{ fontWeight: 500 }}>Present</span>
              </label>

              <label 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  padding: '16px',
                  border: `2px solid ${status === 'absent' ? '#ef4444' : '#e5e7eb'}`,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  flex: 1,
                  backgroundColor: status === 'absent' ? '#fee2e2' : 'white'
                }}
              >
                <input
                  type="radio"
                  name="status"
                  value="absent"
                  checked={status === 'absent'}
                  onChange={(e) => setStatus(e.target.value)}
                  style={{ cursor: 'pointer' }}
                />
                <XCircle size={20} color="#ef4444" />
                <span style={{ fontWeight: 500 }}>Absent</span>
              </label>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? 'Marking Attendance...' : 'Mark Attendance'}
          </button>
        </form>

        <div className="mt-3" style={{ 
          padding: '16px', 
          backgroundColor: '#f3f4f6', 
          borderRadius: '8px' 
        }}>
          <h3 style={{ fontSize: '14px', marginBottom: '8px', color: '#374151' }}>
            Important Notes:
          </h3>
          <ul style={{ 
            fontSize: '13px', 
            color: '#6b7280', 
            paddingLeft: '20px',
            lineHeight: '1.6'
          }}>
            <li>You can mark or update attendance for today and the previous 5 days</li>
            <li>If you've already marked attendance for a date, submitting again will update it</li>
            <li>Make sure to mark your attendance accurately</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MarkAttendance;
