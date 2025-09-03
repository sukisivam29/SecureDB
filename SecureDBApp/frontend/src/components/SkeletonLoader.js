import React from 'react';
import { motion } from 'framer-motion';

const SkeletonLoader = ({ type = 'card', count = 1, className = '' }) => {
  const renderSkeleton = (index) => {
    switch (type) {
      case 'card':
        return (
          <motion.div
            key={index}
            className={`skeleton-card skeleton ${className}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          />
        );
      
      case 'text':
        return (
          <motion.div
            key={index}
            className={`skeleton-text skeleton ${className}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          />
        );
      
      case 'title':
        return (
          <motion.div
            key={index}
            className={`skeleton-title skeleton ${className}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          />
        );
      
      case 'avatar':
        return (
          <motion.div
            key={index}
            className={`skeleton-avatar skeleton ${className}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          />
        );
      
      case 'stat':
        return (
          <motion.div
            key={index}
            className={`stat-card skeleton-card skeleton ${className}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <div className="skeleton skeleton-avatar" style={{ marginBottom: '16px' }}></div>
            <div className="skeleton skeleton-title" style={{ width: '80%', marginBottom: '8px' }}></div>
            <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
          </motion.div>
        );
      
      case 'file':
        return (
          <motion.div
            key={index}
            className={`file-card skeleton-card skeleton ${className}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div className="skeleton skeleton-avatar"></div>
              <div style={{ flex: 1 }}>
                <div className="skeleton skeleton-text" style={{ width: '70%', marginBottom: '4px' }}></div>
                <div className="skeleton skeleton-text" style={{ width: '50%' }}></div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div className="skeleton" style={{ height: '32px', flex: 1, borderRadius: '8px' }}></div>
              <div className="skeleton" style={{ height: '32px', flex: 1, borderRadius: '8px' }}></div>
            </div>
          </motion.div>
        );
      
      default:
        return (
          <motion.div
            key={index}
            className={`skeleton ${className}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          />
        );
    }
  };

  return (
    <>
      {Array.from({ length: count }, (_, index) => renderSkeleton(index))}
    </>
  );
};

export default SkeletonLoader;
