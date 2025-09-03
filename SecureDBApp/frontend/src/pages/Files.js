import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  Files as FilesIcon, 
  Download, 
  Trash2, 
  Shield,
  FileText,
  Image,
  Archive,
  File
} from 'lucide-react';
import api from '../config/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import SkeletonLoader from '../components/SkeletonLoader';

const Files = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const response = await api.get('/api/files/list');
      setFiles(response.data || []);
    } catch (error) {
      console.error('Error fetching files:', error);
      toast.error('Failed to load files');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file) => {
    if (!file) return;

    if (file.size > 1 * 1024 * 1024) {
      toast.error('File size must be less than 1MB');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/api/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        toast.success('File uploaded successfully!');
        fetchFiles(); // Refresh file list
      } else {
        toast.error(response.data.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const downloadFile = async (filename, originalName) => {
    try {
      const response = await api.get(`/api/files/download/${filename}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('File downloaded successfully!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download file');
    }
  };

  const deleteFile = async (filename) => {
    if (!window.confirm('Are you sure you want to delete this file?')) {
      return;
    }

    try {
      const response = await api.delete(`/api/files/delete/${filename}`);
      
      if (response.data.success) {
        toast.success('File deleted successfully!');
        fetchFiles(); // Refresh file list
      } else {
        toast.error(response.data.message || 'Delete failed');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete file');
    }
  };

  const getFileIcon = (contentType) => {
    if (contentType.startsWith('image/')) {
      return <Image size={20} />;
    } else if (contentType.includes('pdf') || contentType.includes('document')) {
      return <FileText size={20} />;
    } else if (contentType.includes('zip') || contentType.includes('archive')) {
      return <Archive size={20} />;
    }
    return <File size={20} />;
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="page-container">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="files-loading"
        >
          <div className="dashboard-header">
            <SkeletonLoader type="title" />
            <SkeletonLoader type="text" />
          </div>
          <div className="skeleton-card" style={{ height: '200px', marginBottom: '32px' }}></div>
          <div className="files-grid">
            <SkeletonLoader type="file" count={6} />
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
          <h1>File Manager</h1>
          <p>Securely upload, manage, and download your encrypted files</p>
        </div>

        <motion.div
          className={`upload-area ${dragOver ? 'dragover' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => document.getElementById('file-input').click()}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ 
            opacity: 1, 
            y: 0, 
            scale: dragOver ? 1.02 : 1,
            borderColor: dragOver ? 'var(--accent-blue)' : 'var(--border-primary)'
          }}
          transition={{ 
            duration: 0.6, 
            delay: 0.1,
            scale: { type: "spring", stiffness: 300 }
          }}
          whileHover={{ 
            scale: 1.01,
            borderColor: 'var(--accent-blue)',
            transition: { duration: 0.2 }
          }}
        >
          <input
            id="file-input"
            type="file"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
            disabled={uploading}
          />
          
          <motion.div 
            className="upload-icon"
            animate={{
              y: uploading ? 0 : [0, -10, 0],
              rotate: uploading ? 0 : [0, 5, -5, 0]
            }}
            transition={{
              y: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 4, repeat: Infinity, ease: "easeInOut" }
            }}
          >
            {uploading ? (
              <LoadingSpinner size="large" />
            ) : (
              <Upload size={48} />
            )}
          </motion.div>
          
          <div className="upload-text">
            <h3>
              {uploading ? 'Uploading...' : 'Drop files here or click to upload'}
            </h3>
            <p>Maximum file size: 1MB • All files are encrypted automatically</p>
          </div>
        </motion.div>

        {files.length > 0 ? (
          <motion.div
            className="files-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="section-header">
              <h2>Your Files ({files.length})</h2>
            </div>
            
            <motion.div 
              className="files-grid"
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
              <AnimatePresence>
                {files.map((file, index) => (
                  <motion.div
                    key={file.filename}
                    className="file-card"
                    variants={{
                      hidden: { opacity: 0, y: 30, scale: 0.9 },
                      show: { opacity: 1, y: 0, scale: 1 }
                    }}
                    exit={{ 
                      opacity: 0, 
                      scale: 0.8, 
                      y: -20,
                      transition: { duration: 0.3 }
                    }}
                    whileHover={{ 
                      scale: 1.03, 
                      y: -5,
                      transition: { type: "spring", stiffness: 300 }
                    }}
                    whileTap={{ scale: 0.97 }}
                    layout
                  >
                    <div className="file-header">
                      <motion.div 
                        className="file-icon"
                        whileHover={{ rotate: 10, scale: 1.1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        {getFileIcon(file.contentType)}
                      </motion.div>
                      <div className="file-info">
                        <motion.h4
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.2 + index * 0.05 }}
                        >
                          {file.originalName}
                        </motion.h4>
                        <motion.div 
                          className="file-meta"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.3 + index * 0.05 }}
                        >
                          {formatFileSize(file.size)} • {formatDate(file.uploadedAt)}
                        </motion.div>
                      </div>
                    </div>
                  
                    <motion.div 
                      className="file-status"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + index * 0.05 }}
                    >
                      <motion.span 
                        className="status-badge encrypted"
                        whileHover={{ scale: 1.05 }}
                      >
                        <motion.div
                          animate={{ 
                            scale: [1, 1.1, 1],
                            opacity: [0.8, 1, 0.8]
                          }}
                          transition={{ 
                            duration: 2, 
                            repeat: Infinity, 
                            ease: "easeInOut" 
                          }}
                        >
                          <Shield size={12} />
                        </motion.div>
                        Encrypted
                      </motion.span>
                    </motion.div>
                  
                    <motion.div 
                      className="file-actions"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.05 }}
                    >
                      <motion.button
                        className="btn btn-secondary"
                        onClick={() => downloadFile(file.filename, file.originalName)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <motion.div
                          whileHover={{ y: -2 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          <Download size={16} />
                        </motion.div>
                        Download
                      </motion.button>
                      <motion.button
                        className="btn btn-danger"
                        onClick={() => deleteFile(file.filename)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <motion.div
                          whileHover={{ rotate: 10 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          <Trash2 size={16} />
                        </motion.div>
                        Delete
                      </motion.button>
                    </motion.div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            className="empty-state"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <motion.div
              animate={{ 
                y: [0, -15, 0],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            >
              <FilesIcon size={64} />
            </motion.div>
            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              No files uploaded yet
            </motion.h3>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              Upload your first file to get started with secure storage
            </motion.p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default Files;
