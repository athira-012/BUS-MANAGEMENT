import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bus, Mail, Lock, User, Phone, UserPlus } from 'lucide-react';
import api from '../utils/api';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'student',
    rollNumber: '',
    isHostelStudent: false,
    licenseNumber: '',
    preferredStopId: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [stops, setStops] = useState([]);
  const [loadingStops, setLoadingStops] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  // Fetch available stops for students
  useEffect(() => {
    const fetchStops = async () => {
      setLoadingStops(true);
      try {
        console.log('Fetching stops from API...');
        const response = await api.get('/admin/stops/public');
        console.log('Stops fetched successfully:', response.data);
        setStops(response.data);
      } catch (error) {
        console.error('Failed to fetch stops:', error);
        // Fallback: try without auth
        try {
          console.log('Trying fallback fetch...');
          const fallbackResponse = await fetch('http://localhost:5000/api/admin/stops/public');
          const data = await fallbackResponse.json();
          console.log('Fallback stops fetched:', data);
          setStops(data);
        } catch (fallbackError) {
          console.error('Fallback failed:', fallbackError);
          setError('Unable to load bus stops. Please try again later.');
        }
      } finally {
        setLoadingStops(false);
      }
    };
    
    if (formData.role === 'student') {
      fetchStops();
    }
  }, [formData.role]);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await register(formData);
    
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <Bus size={48} className="auth-icon" />
          <h1>Create Account</h1>
          <p>Register for College Bus Tracker</p>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>
              <User size={18} />
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="form-group">
            <label>
              <Mail size={18} />
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>
              <Lock size={18} />
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password (min 6 characters)"
              required
              minLength="6"
            />
          </div>

          <div className="form-group">
            <label>
              <Phone size={18} />
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
            />
          </div>

          <div className="form-group">
            <label>Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="student">Student</option>
              <option value="driver">Driver</option>
              <option value="warden">Warden</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {formData.role === 'student' && (
            <>
              <div className="form-group">
                <label>Roll Number</label>
                <input
                  type="text"
                  name="rollNumber"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  placeholder="Enter your roll number"
                  required
                />
              </div>

              <div className="form-group">
                <label>Preferred Bus Stop</label>
                <select
                  name="preferredStopId"
                  value={formData.preferredStopId}
                  onChange={handleChange}
                  required
                  disabled={loadingStops}
                >
                  <option value="">
                    {loadingStops ? 'Loading stops...' : 'Select your nearest stop'}
                  </option>
                  {stops.map(stop => (
                    <option key={stop._id} value={stop._id}>
                      {stop.stopName} ({stop.stopCode})
                    </option>
                  ))}
                </select>
                <small style={{ color: '#6b7280', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                  {loadingStops ? 'Loading available bus stops...' : 
                   stops.length === 0 ? 'No stops available. Please contact admin.' :
                   `${stops.length} stops available - Select the bus stop nearest to your location`}
                </small>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="isHostelStudent"
                    checked={formData.isHostelStudent}
                    onChange={handleChange}
                  />
                  I am a hostel student
                </label>
              </div>
            </>
          )}

          {formData.role === 'driver' && (
            <div className="form-group">
              <label>License Number</label>
              <input
                type="text"
                name="licenseNumber"
                value={formData.licenseNumber}
                onChange={handleChange}
                placeholder="Enter your license number"
              />
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            <UserPlus size={18} />
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Sign in here</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;
