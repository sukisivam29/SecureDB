import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { Files, Shield, Clock, TrendingUp } from 'lucide-react';
import api from '../config/api';
import LoadingSpinner from '../components/LoadingSpinner';
import SkeletonLoader from '../components/SkeletonLoader';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalFiles: 0,
    totalSize: 0,
    recentUploads: 0
  });
  const [recentFiles, setRecentFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/api/files/list');
      const files = response.data || [];
      
      // Calculate stats
      const totalFiles = files.length;
      const totalSize = files.reduce((sum, file) => sum + (file.size || 0), 0);
      const recentUploads = files.filter(file => {
        const uploadDate = new Date(file.uploadedAt);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return uploadDate > weekAgo;
      }).length;

      setStats({ totalFiles, totalSize, recentUploads });
      setRecentFiles(files.slice(0, 5)); // Show 5 most recent files
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="page-container">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="dashboard-loading"
        >
          <div className="dashboard-header">
            <SkeletonLoader type="title" />
            <SkeletonLoader type="text" />
          </div>
          <div className="dashboard-stats">
            <SkeletonLoader type="stat" count={3} />
          </div>
          <div className="recent-files-section">
            <SkeletonLoader type="title" />
            <SkeletonLoader type="file" count={3} />
          </div>
        </motion.div>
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
          <h1>Welcome back, {user?.displayName}!</h1>
          <p>Here's an overview of your secure file storage</p>
        </div>

        <motion.div 
          className="dashboard-stats"
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
          initial="hidden"
          animate="show"
        >
          <motion.div 
            className="stat-card"
            variants={{
              hidden: { opacity: 0, y: 20, scale: 0.9 },
              show: { opacity: 1, y: 0, scale: 1 }
            }}
            whileHover={{ 
              scale: 1.05, 
              y: -5,
              transition: { type: "spring", stiffness: 300 }
            }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div 
              className="stat-icon blue"
              whileHover={{ scale: 1.1, y: -2 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <Files size={24} />
            </motion.div>
            <div className="stat-value">
              {stats.totalFiles}
            </div>
            <div className="stat-label">Total Files</div>
          </motion.div>

          <motion.div 
            className="stat-card"
            variants={{
              hidden: { opacity: 0, y: 20, scale: 0.9 },
              show: { opacity: 1, y: 0, scale: 1 }
            }}
            whileHover={{ 
              scale: 1.05, 
              y: -5,
              transition: { type: "spring", stiffness: 300 }
            }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div 
              className="stat-icon green"
              whileHover={{ scale: 1.1, y: -2 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <Shield size={24} />
            </motion.div>
            <div className="stat-value">
              {formatFileSize(stats.totalSize)}
            </div>
            <div className="stat-label">Storage Used</div>
          </motion.div>

          <motion.div 
            className="stat-card"
            variants={{
              hidden: { opacity: 0, y: 20, scale: 0.9 },
              show: { opacity: 1, y: 0, scale: 1 }
            }}
            whileHover={{ 
              scale: 1.05, 
              y: -5,
              transition: { type: "spring", stiffness: 300 }
            }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div 
              className="stat-icon purple"
              whileHover={{ scale: 1.1, y: -2 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <TrendingUp size={24} />
            </motion.div>
            <div className="stat-value">
              {stats.recentUploads}
            </div>
            <div className="stat-label">Recent Uploads</div>
          </motion.div>
        </motion.div>

        <motion.div
          className="recent-files-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <h2>Recent Files</h2>
          <AnimatePresence>
            {recentFiles.length > 0 ? (
              <motion.div 
                className="recent-files-list"
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.1
                    }
                  }
                }}
                initial="hidden"
                animate="show"
              >
                {recentFiles.map((file, index) => (
                  <motion.div
                    key={file.filename}
                    className="recent-file-item glass-hover"
                    variants={{
                      hidden: { opacity: 0, x: -30, scale: 0.9 },
                      show: { opacity: 1, x: 0, scale: 1 }
                    }}
                    whileHover={{ 
                      scale: 1.02, 
                      x: 5,
                      transition: { type: "spring", stiffness: 300 }
                    }}
                    whileTap={{ scale: 0.98 }}
                    layout
                  >
                    <motion.div 
                      className="file-icon"
                      whileHover={{ scale: 1.1, y: -1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <Files size={20} />
                    </motion.div>
                    <div className="file-details">
                      <motion.h4
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 + index * 0.1 }}
                      >
                        {file.originalName}
                      </motion.h4>
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                      >
                        {formatFileSize(file.size)} • {formatDate(file.uploadedAt)}
                      </motion.p>
                    </div>
                    <motion.div 
                      className="file-status"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                    >
                      <span className="status-badge encrypted">
                        <Shield size={12} />
                        Encrypted
                      </span>
                    </motion.div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div 
                className="empty-state"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
              >
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Files size={48} />
                </motion.div>
                <motion.h3
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  No files yet
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  Upload your first file to get started with SecureDB
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          className="quick-actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <h2>Quick Actions</h2>
          <motion.div 
            className="action-cards"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.2
                }
              }
            }}
            initial="hidden"
            animate="show"
          >
            <motion.a 
              href="/files" 
              className="action-card glass-hover"
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.9 },
                show: { opacity: 1, y: 0, scale: 1 }
              }}
              whileHover={{ 
                scale: 1.05, 
                y: -10,
                transition: { type: "spring", stiffness: 300 }
              }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div
                whileHover={{ scale: 1.2, y: -3 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Files size={32} />
              </motion.div>
              <h3>Upload Files</h3>
              <p>Securely upload and manage your files</p>
            </motion.a>
            <motion.a 
              href="/profile" 
              className="action-card glass-hover"
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.9 },
                show: { opacity: 1, y: 0, scale: 1 }
              }}
              whileHover={{ 
                scale: 1.05, 
                y: -10,
                transition: { type: "spring", stiffness: 300 }
              }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div
                whileHover={{ scale: 1.2, y: -3 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Shield size={32} />
              </motion.div>
              <h3>Security Settings</h3>
              <p>Manage your account and security preferences</p>
            </motion.a>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
