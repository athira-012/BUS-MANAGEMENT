import React, { useState, useEffect } from 'react';
import { Download, Calendar, BarChart3 } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';

const AttendanceReport = () => {
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchSummary();
  }, [month, year]);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/admin/attendance-summary?month=${month}&year=${year}`);
      setSummary(response.data.summary);
    } catch (error) {
      console.error('Failed to fetch attendance summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    let csv = 'Stop Name,Stop Code,Total Present,Total Absent,Student Name,Roll Number,Status,Date,Bus\n';
    
    summary.forEach(stopData => {
      stopData.students.forEach(student => {
        const date = new Date(student.date).toLocaleDateString();
        const bus = student.bus ? `${student.bus.number} - ${student.bus.name}` : 'N/A';
        csv += `"${stopData.stop.name}","${stopData.stop.code}",${stopData.present},${stopData.absent},"${student.name}","${student.rollNumber}","${student.status}","${date}","${bus}"\n`;
      });
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_report_${year}_${month}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                      'July', 'August', 'September', 'October', 'November', 'December'];

  if (loading) return <Loading />;

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>
          <BarChart3 size={24} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          Monthly Attendance Report
        </h2>
        
        <button
          className="btn btn-success"
          onClick={downloadCSV}
          disabled={summary.length === 0}
        >
          <Download size={18} />
          Download CSV
        </button>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
          <label>Month</label>
          <select value={month} onChange={(e) => setMonth(parseInt(e.target.value))}>
            {monthNames.map((name, index) => (
              <option key={index} value={index + 1}>{name}</option>
            ))}
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
          <label>Year</label>
          <select value={year} onChange={(e) => setYear(parseInt(e.target.value))}>
            {[2024, 2025, 2026].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ 
        padding: '12px', 
        backgroundColor: '#f3f4f6', 
        borderRadius: '8px',
        marginBottom: '20px',
        textAlign: 'center'
      }}>
        <h3 style={{ margin: 0, fontSize: '18px' }}>
          <Calendar size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          {monthNames[month - 1]} {year}
        </h3>
      </div>

      {summary.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
          No attendance records found for this month
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {summary.map((stopData) => (
            <div
              key={stopData.stop.id}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '16px',
                backgroundColor: 'white'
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
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Present</p>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981', margin: 0 }}>
                      {stopData.present}
                    </p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Absent</p>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#ef4444', margin: 0 }}>
                      {stopData.absent}
                    </p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Total</p>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6', margin: 0 }}>
                      {stopData.present + stopData.absent}
                    </p>
                  </div>
                </div>
              </div>

              <details>
                <summary style={{ cursor: 'pointer', fontWeight: 'bold', marginBottom: '12px' }}>
                  View Detailed Records ({stopData.students.length} entries)
                </summary>
                <div style={{ overflowX: 'auto' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Name</th>
                        <th>Roll Number</th>
                        <th>Status</th>
                        <th>Bus</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stopData.students.map((student, index) => (
                        <tr key={index}>
                          <td>{new Date(student.date).toLocaleDateString()}</td>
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
              </details>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AttendanceReport;
