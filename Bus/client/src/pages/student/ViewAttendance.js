import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle, XCircle } from 'lucide-react';
import api from '../../utils/api';
import { formatDate } from '../../utils/dateUtils';
import Loading from '../../components/Loading';

const ViewAttendance = () => {
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ present: 0, absent: 0, total: 0 });
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const response = await api.get('/student/attendance?limit=50');
      setAttendances(response.data);
      
      // Calculate stats
      const present = response.data.filter(a => a.status === 'present').length;
      const absent = response.data.filter(a => a.status === 'absent').length;
      setStats({ present, absent, total: response.data.length });
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container">
      <button className="btn btn-secondary mb-3" onClick={() => navigate('/student')}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <h1 className="mb-3">Attendance History</h1>

      <div className="grid grid-3 mb-3">
        <div className="card" style={{ borderTop: '4px solid #3b82f6' }}>
          <h3 style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
            Total Records
          </h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937' }}>
            {stats.total}
          </p>
        </div>

        <div className="card" style={{ borderTop: '4px solid #10b981' }}>
          <h3 style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
            Present Days
          </h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
            {stats.present}
          </p>
        </div>

        <div className="card" style={{ borderTop: '4px solid #ef4444' }}>
          <h3 style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
            Absent Days
          </h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ef4444' }}>
            {stats.absent}
          </p>
        </div>
      </div>

      <div className="card">
        {attendances.length === 0 ? (
          <div className="text-center" style={{ padding: '40px', color: '#6b7280' }}>
            <Calendar size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>No attendance records found</p>
            <button 
              className="btn btn-primary mt-2"
              onClick={() => navigate('/student/mark-attendance')}
            >
              Mark Your First Attendance
            </button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Bus</th>
                  <th>Stop</th>
                </tr>
              </thead>
              <tbody>
                {attendances.map((attendance) => (
                  <tr key={attendance._id}>
                    <td>{formatDate(attendance.date)}</td>
                    <td>
                      {attendance.status === 'present' ? (
                        <span className="badge badge-success">
                          <CheckCircle size={14} style={{ marginRight: '4px' }} />
                          Present
                        </span>
                      ) : (
                        <span className="badge badge-danger">
                          <XCircle size={14} style={{ marginRight: '4px' }} />
                          Absent
                        </span>
                      )}
                    </td>
                    <td>
                      {attendance.busId 
                        ? `${attendance.busId.busNumber} - ${attendance.busId.busName}`
                        : 'N/A'
                      }
                    </td>
                    <td>
                      {attendance.stopId?.stopName || 'N/A'}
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

export default ViewAttendance;
