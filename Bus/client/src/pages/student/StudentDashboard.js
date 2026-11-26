import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, CheckSquare, Eye, MapPin, AlertCircle, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/student/profile');
        setProfile(response.data);
      } catch (error) {
        console.error('Failed to fetch profile:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // Base menu items
  const baseMenuItems = [
    {
      title: 'View/Edit Profile',
      description: 'Manage your personal information',
      icon: User,
      path: '/student/profile',
      color: '#3b82f6'
    },
    {
      title: 'Mark Attendance',
      description: 'Mark your attendance for today or prior 5 days',
      icon: CheckSquare,
      path: '/student/mark-attendance',
      color: '#10b981'
    },
    {
      title: 'View Attendance',
      description: 'Check your attendance history',
      icon: Eye,
      path: '/student/view-attendance',
      color: '#f59e0b'
    },
    {
      title: 'Live Location',
      description: 'Track your bus in real-time',
      icon: MapPin,
      path: '/student/live-location',
      color: '#ef4444'
    }
  ];

  // Add Gate Pass option for hostel students
  const menuItems = profile?.isHostelStudent 
    ? [
        {
          title: 'Gate Pass',
          description: 'Submit and manage your gate pass applications',
          icon: FileText,
          path: '/student/gatepass',
          color: '#8b5cf6',
          hostelOnly: true
        },
        ...baseMenuItems
      ]
    : baseMenuItems;

  const busAssigned = profile?.busId;

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>Student Dashboard</h1>
        <p>Welcome! Choose an option below to get started</p>
      </div>

      {!loading && profile?.isHostelStudent && !profile?.hasApprovedGatePass && (
        <div className="alert alert-danger" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <AlertCircle size={24} />
          <div>
            <strong>⚠️ Gate Pass Required</strong>
            <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>
              As a hostel student, you must submit a gate pass and get it approved by the warden before bus allocation. 
              Click on "Gate Pass" below to submit your application.
            </p>
          </div>
        </div>
      )}

      {!loading && !busAssigned && (
        <div className="alert alert-warning" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <AlertCircle size={24} />
          <div>
            <strong>Bus Seat Not Allocated Yet</strong>
            <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>
              Your bus seat allocation is pending. Please wait for the {profile?.isHostelStudent ? 'warden and ' : ''}admin to assign your bus. 
              {profile?.isHostelStudent && ' Make sure your gate pass is approved first.'}
            </p>
          </div>
        </div>
      )}

      {!loading && busAssigned && (
        <div className="alert alert-success" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <CheckSquare size={24} />
          <div>
            <strong>Bus Assigned!</strong>
            <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>
              You are assigned to <strong>{profile.busId.busNumber} - {profile.busId.busName}</strong>, 
              Seat: <strong>{profile.seatNumber}</strong>. You can now mark attendance and view live location.
            </p>
          </div>
        </div>
      )}

      <div className="dashboard-grid">
        {menuItems.map((item, index) => {
          const isDisabled = !busAssigned && (item.title === 'Mark Attendance' || item.title === 'Live Location');
          const isGatePass = item.hostelOnly;
          
          return (
            <div
              key={index}
              className="dashboard-card"
              onClick={() => !isDisabled && navigate(item.path)}
              style={{ 
                borderTopColor: item.color,
                opacity: isDisabled ? 0.5 : 1,
                cursor: isDisabled ? 'not-allowed' : 'pointer',
                position: 'relative'
              }}
            >
              {isGatePass && (
                <span style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  backgroundColor: '#8b5cf6',
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '10px',
                  fontWeight: 'bold'
                }}>
                  HOSTEL
                </span>
              )}
              <div className="dashboard-card-icon" style={{ backgroundColor: `${item.color}20` }}>
                <item.icon size={32} color={item.color} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              {isDisabled && (
                <span style={{ 
                  fontSize: '12px', 
                  color: '#ef4444', 
                  marginTop: '8px', 
                  display: 'block',
                  fontWeight: 'bold'
                }}>
                  ⚠️ Requires Bus Allocation
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StudentDashboard;
