import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  Mail, 
  Calendar, 
  Shield, 
  Clock,
  Key,
  Database
} from 'lucide-react';
import api from '../config/api';

const Profile = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/api/user/profile');
      setProfileData(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="dashboard-header">
          <h1>Profile & Security</h1>
          <p>Manage your account information and security settings</p>
        </div>

        <div className="profile-grid">
          <motion.div
            className="profile-card"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="profile-header">
              <div className="profile-avatar">
                {user?.displayName?.charAt(0).toUpperCase() || 'U'}
              </div>
              <h2>{user?.displayName || 'User'}</h2>
              <p>{user?.email}</p>
            </div>

            <div className="profile-info">
              <div className="info-group">
                <div className="info-item">
                  <User className="info-icon" size={20} />
                  <div>
                    <span className="info-label">Display Name</span>
                    <span className="info-value">{user?.displayName || 'Not set'}</span>
                  </div>
                </div>
              </div>

              <div className="info-group">
                <div className="info-item">
                  <Mail className="info-icon" size={20} />
                  <div>
                    <span className="info-label">Email Address</span>
                    <span className="info-value">{user?.email}</span>
                  </div>
                </div>
              </div>

              <div className="info-group">
                <div className="info-item">
                  <Calendar className="info-icon" size={20} />
                  <div>
                    <span className="info-label">Account Created</span>
                    <span className="info-value">
                      {profileData?.createdAt ? formatDate(profileData.createdAt) : 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="info-group">
                <div className="info-item">
                  <Clock className="info-icon" size={20} />
                  <div>
                    <span className="info-label">Last Login</span>
                    <span className="info-value">
                      {profileData?.lastLoginAt ? formatDate(profileData.lastLoginAt) : 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="security-section"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="security-card">
              <div className="card-header">
                <Shield className="header-icon" size={24} />
                <h3>Security Features</h3>
              </div>
              
              <div className="security-features">
                <div className="feature-item">
                  <div className="feature-icon">
                    <Key size={20} />
                  </div>
                  <div className="feature-info">
                    <h4>3-Layer Encryption</h4>
                    <p>Your data is protected with military-grade AES encryption</p>
                  </div>
                  <div className="feature-status active">
                    <span>Active</span>
                  </div>
                </div>

                <div className="feature-item">
                  <div className="feature-icon">
                    <Database size={20} />
                  </div>
                  <div className="feature-info">
                    <h4>Secure Storage</h4>
                    <p>Files are encrypted before being stored in the database</p>
                  </div>
                  <div className="feature-status active">
                    <span>Active</span>
                  </div>
                </div>

                <div className="feature-item">
                  <div className="feature-icon">
                    <Shield size={20} />
                  </div>
                  <div className="feature-info">
                    <h4>User Isolation</h4>
                    <p>Each user has unique encryption keys for maximum security</p>
                  </div>
                  <div className="feature-status active">
                    <span>Active</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="account-stats">
              <h3>Account Statistics</h3>
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-value">{user?.userId?.slice(0, 8)}...</div>
                  <div className="stat-label">User ID</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">AES-256</div>
                  <div className="stat-label">Encryption</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">SHA-256</div>
                  <div className="stat-label">Hashing</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
