import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Bus } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleName = (role) => {
    const roleNames = {
      student: 'Student',
      driver: 'Driver',
      warden: 'Warden',
      admin: 'Admin'
    };
    return roleNames[role] || role;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand" onClick={() => navigate('/')}>
          <Bus size={24} />
          <span>College Bus Tracker</span>
        </div>
        
        {user && (
          <div className="navbar-menu">
            <div className="navbar-user">
              <User size={18} />
              <span>{user.name}</span>
              <span className="navbar-role">{getRoleName(user.role)}</span>
            </div>
            <button className="btn btn-secondary" onClick={handleLogout}>
              <LogOut size={18} />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
