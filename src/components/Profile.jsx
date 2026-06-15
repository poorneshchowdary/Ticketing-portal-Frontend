import React, { useState, useEffect } from 'react';
import './Profile.css';

const Profile = ({ logout }) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    const storedEmail = localStorage.getItem("email") || localStorage.getItem("username") || "user@example.com";
    const storedRole = localStorage.getItem("role") || "USER";
    setEmail(storedEmail);
    setRole(storedRole);
  }, []);

  return (
    <div className="profile-wrapper">
      <div className="profile-card animate-scale-in">
        <div className="profile-header">
          <label>My Profile</label>
          <div className="profile-avatar">
            {email.charAt(0).toUpperCase()}
          </div>
        </div>
        <div className="profile-content">
          <label>Email Address</label>
          <div className="profile-info-group">
            <span className="profile-icon">✉️</span>
            <input type="text" value={email} readOnly />
          </div>

          <label>System Role Privilege</label>
          <div className="profile-info-group">
            <span className="profile-icon">🛡️</span>
            <input type="text" value={role} readOnly />
          </div>

          <label>Account Status</label>
          <div className="profile-info-group">
            <span className="profile-icon">🟢</span>
            <input type="text" value="Active (pgAdmin Verified)" readOnly className="status-active" />
          </div>

          <button onClick={logout} className="profile-logout-btn">
            Logout Session
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
