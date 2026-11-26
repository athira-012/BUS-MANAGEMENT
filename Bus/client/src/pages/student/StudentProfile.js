import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, FileText } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/Loading';

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [gatePassData, setGatePassData] = useState({
    gatePassNumber: '',
    reason: '',
    fromDate: '',
    toDate: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showGatePassForm, setShowGatePassForm] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/student/profile');
      setProfile(response.data);
      setFormData({
        name: response.data.name,
        email: response.data.email,
        phone: response.data.phone || ''
      });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to load profile' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleGatePassChange = (e) => {
    setGatePassData({
      ...gatePassData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      await api.put('/student/profile', formData);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      fetchProfile();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to update profile' 
      });
    } finally {
      setSaving(false);
    }
  };

  const handleGatePassSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      await api.post('/student/gatepass', gatePassData);
      setMessage({ type: 'success', text: 'Gate pass submitted successfully!' });
      setGatePassData({
        gatePassNumber: '',
        reason: '',
        fromDate: '',
        toDate: ''
      });
      setShowGatePassForm(false);
      fetchProfile();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to submit gate pass' 
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container">
      <button className="btn btn-secondary mb-3" onClick={() => navigate('/student')}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <h1 className="mb-3">Student Profile</h1>

      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-2">
        <div className="card">
          <h2 className="mb-2">Personal Information</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 className="mb-2">Additional Details</h2>
          
          <div className="form-group">
            <label>Roll Number</label>
            <input type="text" value={profile?.rollNumber || 'N/A'} disabled />
          </div>

          <div className="form-group">
            <label>Student Type</label>
            <input 
              type="text" 
              value={profile?.isHostelStudent ? 'Hostel Student' : 'Day Scholar'} 
              disabled 
            />
          </div>

          {profile?.busId && (
            <>
              <div className="form-group">
                <label>Assigned Bus</label>
                <input 
                  type="text" 
                  value={`${profile.busId.busNumber} - ${profile.busId.busName}`} 
                  disabled 
                />
              </div>

              <div className="form-group">
                <label>Seat Number</label>
                <input type="text" value={profile?.seatNumber || 'N/A'} disabled />
              </div>
            </>
          )}

          {profile?.stopId && (
            <div className="form-group">
              <label>Bus Stop</label>
              <input type="text" value={profile.stopId.stopName} disabled />
            </div>
          )}

          {profile?.isHostelStudent && (
            <div className="form-group">
              <label>Gate Pass Status</label>
              <input 
                type="text" 
                value={profile?.hasApprovedGatePass ? 'Approved' : 'Not Approved'} 
                disabled 
              />
            </div>
          )}
        </div>
      </div>

      {profile?.isHostelStudent && !profile?.hasApprovedGatePass && (
        <div className="card mt-3">
          <h2 className="mb-2">Gate Pass Submission</h2>
          <p className="mb-2" style={{ color: '#6b7280' }}>
            As a hostel student, you need to submit a gate pass to get bus seat allocation.
          </p>

          {!showGatePassForm ? (
            <button 
              className="btn btn-primary" 
              onClick={() => setShowGatePassForm(true)}
            >
              <FileText size={18} />
              Submit Gate Pass
            </button>
          ) : (
            <form onSubmit={handleGatePassSubmit}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Gate Pass Number</label>
                  <input
                    type="text"
                    name="gatePassNumber"
                    value={gatePassData.gatePassNumber}
                    onChange={handleGatePassChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Reason</label>
                  <input
                    type="text"
                    name="reason"
                    value={gatePassData.reason}
                    onChange={handleGatePassChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>From Date</label>
                  <input
                    type="date"
                    name="fromDate"
                    value={gatePassData.fromDate}
                    onChange={handleGatePassChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>To Date</label>
                  <input
                    type="date"
                    name="toDate"
                    value={gatePassData.toDate}
                    onChange={handleGatePassChange}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={18} />
                  {saving ? 'Submitting...' : 'Submit Gate Pass'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowGatePassForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentProfile;
