import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Database } from 'lucide-react';

const Logo = ({ size = 'medium', showText = true }) => {
  const sizes = {
    small: { icon: 24, text: '1.2rem', spacing: 8 },
    medium: { icon: 32, text: '1.5rem', spacing: 12 },
    large: { icon: 48, text: '2rem', spacing: 16 }
  };

  const currentSize = sizes[size];

  return (
    <motion.div 
      className="logo"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: `${currentSize.spacing}px`,
        justifyContent: 'center'
      }}
    >
      <motion.div 
        className="logo-icon"
        whileHover={{ scale: 1.1, rotate: 5 }}
        transition={{ type: "spring", stiffness: 300 }}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <motion.div
          animate={{ 
            boxShadow: [
              '0 0 20px rgba(59, 130, 246, 0.3)',
              '0 0 30px rgba(147, 51, 234, 0.4)',
              '0 0 20px rgba(59, 130, 246, 0.3)'
            ]
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background: 'linear-gradient(135deg, #3b82f6, #9333ea)',
            borderRadius: '12px',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Shield size={currentSize.icon} color="white" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
          style={{
            position: 'absolute',
            bottom: '-4px',
            right: '-4px',
            background: 'linear-gradient(135deg, #10b981, #059669)',
            borderRadius: '8px',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Database size={currentSize.icon * 0.6} color="white" />
        </motion.div>
      </motion.div>

      {showText && (
        <motion.div 
          className="logo-text"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          style={{
            fontSize: currentSize.text,
            fontWeight: '700',
            background: 'linear-gradient(135deg, #3b82f6, #9333ea)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            letterSpacing: '-0.02em'
          }}
        >
          SecureDB
        </motion.div>
      )}
    </motion.div>
  );
};

export default Logo;
