import React, { useState, useEffect } from 'react';
import { Users, Phone, MapPin, Bus as BusIcon, Home } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';

const ViewStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, allocated, pending

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/admin/users?role=student');
      setStudents(response.data);
    } catch (error) {
      console.error('Failed to fetch students:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student => {
    if (filter === 'allocated') return student.busId;
    if (filter === 'pending') return !student.busId;
    return true;
  });

  if (loading) return <Loading />;

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>
          <Users size={24} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          All Students ({filteredStudents.length})
        </h2>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('all')}
            style={{ padding: '8px 16px' }}
          >
            All ({students.length})
          </button>
          <button
            className={`btn ${filter === 'allocated' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('allocated')}
            style={{ padding: '8px 16px' }}
          >
            Bus Allocated ({students.filter(s => s.busId).length})
          </button>
          <button
            className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('pending')}
            style={{ padding: '8px 16px' }}
          >
            Pending ({students.filter(s => !s.busId).length})
          </button>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
          No students found
        </p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll Number</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Type</th>
                <th>Stop</th>
                <th>Bus</th>
                <th>Seat</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student._id}>
                  <td>
                    <strong>{student.name}</strong>
                  </td>
                  <td>{student.rollNumber || 'N/A'}</td>
                  <td>{student.email}</td>
                  <td>
                    <Phone size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    {student.phone || 'N/A'}
                  </td>
                  <td>
                    <span className={`badge ${student.isHostelStudent ? 'badge-info' : 'badge-success'}`}>
                      {student.isHostelStudent ? (
                        <>
                          <Home size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                          Hostel
                        </>
                      ) : (
                        'Day Scholar'
                      )}
                    </span>
                  </td>
                  <td>
                    {student.stopId ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={14} />
                        {student.stopId.stopName}
                      </span>
                    ) : (
                      <span style={{ color: '#6b7280' }}>Not Set</span>
                    )}
                  </td>
                  <td>
                    {student.busId ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <BusIcon size={14} />
                        {student.busId.busNumber}
                      </span>
                    ) : (
                      <span className="badge badge-warning">Pending</span>
                    )}
                  </td>
                  <td>
                    {student.seatNumber || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ViewStudents;
