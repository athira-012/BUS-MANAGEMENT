import React, { useState, useEffect } from 'react';
import { Bus, MapPin, Users, AlertCircle } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';

const DriverDashboard = () => {
  const [busData, setBusData] = useState(null);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [locationEnabled, setLocationEnabled] = useState(false);

  useEffect(() => {
    fetchBusData();
    // Try to get geolocation
    if (navigator.geolocation) {
      setLocationEnabled(true);
      startLocationTracking();
    }
  }, []);

  const fetchBusData = async () => {
    try {
      const [busRes, studentsRes] = await Promise.all([
        api.get('/driver/bus'),
        api.get('/driver/students')
      ]);
      
      setBusData(busRes.data);
      setStops(studentsRes.data.stops || []);
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to fetch bus data' 
      });
    } finally {
      setLoading(false);
    }
  };

  const startLocationTracking = () => {
    if (navigator.geolocation) {
      navigator.geolocation.watchPosition(
        (position) => {
          updateLocation(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error('Geolocation error:', error);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
    }
  };

  const updateLocation = async (latitude, longitude) => {
    try {
      await api.put('/driver/location', { latitude, longitude });
    } catch (error) {
      console.error('Failed to update location:', error);
    }
  };

  const manualUpdateLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            await updateLocation(position.coords.latitude, position.coords.longitude);
            setMessage({ type: 'success', text: 'Location updated successfully!' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
          } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update location' });
          }
        },
        (error) => {
          setMessage({ type: 'error', text: 'Unable to get your location' });
        }
      );
    } else {
      setMessage({ type: 'error', text: 'Geolocation is not supported by your browser' });
    }
  };

  if (loading) return <Loading />;

  if (!busData) {
    return (
      <div className="container">
        <div className="card text-center">
          <Bus size={48} style={{ margin: '0 auto 16px', color: '#6b7280' }} />
          <h2>No Bus Assigned</h2>
          <p style={{ color: '#6b7280', marginTop: '8px' }}>
            Please contact the admin to get a bus assigned to you.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="mb-3">Driver Dashboard</h1>

      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-3 mb-3">
        <div className="card" style={{ borderTop: '4px solid #3b82f6' }}>
          <h3 style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
            Your Bus
          </h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>
            {busData.busNumber}
          </p>
          <p style={{ color: '#6b7280', fontSize: '14px' }}>{busData.busName}</p>
        </div>

        <div className="card" style={{ borderTop: '4px solid #10b981' }}>
          <h3 style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
            Total Stops
          </h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
            {stops.length}
          </p>
        </div>

        <div className="card" style={{ borderTop: '4px solid #f59e0b' }}>
          <h3 style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
            Location Tracking
          </h3>
          <p style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>
            <span className={`badge ${locationEnabled ? 'badge-success' : 'badge-danger'}`}>
              {locationEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </p>
          <button 
            className="btn btn-primary" 
            onClick={manualUpdateLocation}
            style={{ padding: '6px 12px', fontSize: '12px' }}
          >
            <MapPin size={14} />
            Update Now
          </button>
        </div>
      </div>

      <div className="card">
        <h2 className="mb-2">
          <Users size={24} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          Students by Stop
        </h2>
        <p style={{ color: '#6b7280', marginBottom: '20px' }}>
          🔴 Stops with NO students present are shown at the top in RED - you can skip these stops
        </p>

        {stops.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
            No students assigned to your bus yet
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {stops.map((stop, index) => {
              const allAbsent = stop.allAbsent || stop.students.every(s => s.attendanceStatus === 'absent');
              const hasAbsent = stop.hasAbsentStudents;
              const presentCount = stop.presentCount || stop.students.filter(s => s.attendanceStatus === 'present').length;
              
              return (
                <div
                  key={stop.stopId}
                  style={{
                    border: `3px solid ${allAbsent ? '#ef4444' : hasAbsent ? '#f59e0b' : '#10b981'}`,
                    borderRadius: '8px',
                    padding: '16px',
                    backgroundColor: allAbsent ? '#fee2e2' : 'white',
                    boxShadow: allAbsent ? '0 4px 6px rgba(239, 68, 68, 0.3)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', marginBottom: '4px', color: allAbsent ? '#dc2626' : '#1f2937' }}>
                        {allAbsent && '🔴 '}Stop {index + 1}: {stop.stopName}
                      </h3>
                      <p style={{ fontSize: '12px', color: '#6b7280' }}>
                        {stop.stopCode} • {presentCount} Present / {stop.students.length} Total
                      </p>
                    </div>
                    {allAbsent && (
                      <span className="badge badge-danger" style={{ fontSize: '14px', padding: '8px 12px' }}>
                        <AlertCircle size={16} style={{ marginRight: '4px' }} />
                        SKIP THIS STOP - NO STUDENTS
                      </span>
                    )}
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Seat</th>
                          <th>Name</th>
                          <th>Roll Number</th>
                          <th>Phone</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stop.students.map((student) => (
                          <tr key={student.id}>
                            <td>{student.seatNumber}</td>
                            <td>{student.name}</td>
                            <td>{student.rollNumber}</td>
                            <td>{student.phone || 'N/A'}</td>
                            <td>
                              {student.attendanceStatus === 'present' && (
                                <span className="badge badge-success">Present</span>
                              )}
                              {student.attendanceStatus === 'absent' && (
                                <span className="badge badge-danger">Absent</span>
                              )}
                              {student.attendanceStatus === 'not_marked' && (
                                <span className="badge badge-warning">Not Marked</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverDashboard;
