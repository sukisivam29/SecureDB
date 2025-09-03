import React from 'react';
import { motion } from 'framer-motion';

const AnimatedText = ({ 
  text, 
  delay = 0, 
  className = '', 
  variant = 'fadeUp',
  stagger = 0.03 
}) => {
  const variants = {
    fadeUp: {
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0 }
    },
    slideIn: {
      hidden: { opacity: 0, x: -20 },
      visible: { opacity: 1, x: 0 }
    },
    scale: {
      hidden: { opacity: 0, scale: 0.8 },
      visible: { opacity: 1, scale: 1 }
    },
    typewriter: {
      hidden: { width: 0 },
      visible: { width: 'auto' }
    }
  };

  if (variant === 'typewriter') {
    return (
      <motion.div
        className={`overflow-hidden whitespace-nowrap ${className}`}
        initial="hidden"
        animate="visible"
        variants={variants[variant]}
        transition={{ 
          duration: 1.5, 
          delay,
          ease: "easeInOut"
        }}
      >
        {text}
      </motion.div>
    );
  }

  // For character-by-character animations
  if (variant === 'stagger') {
    return (
      <motion.div
        className={className}
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: stagger,
              delayChildren: delay
            }
          }
        }}
      >
        {text.split('').map((char, index) => (
          <motion.span
            key={index}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
            transition={{ duration: 0.3 }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </motion.div>
    );
  }

  // For word-by-word animations
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: stagger * 10,
            delayChildren: delay
          }
        }
      }}
    >
      {text.split(' ').map((word, index) => (
        <motion.span
          key={index}
          className="inline-block mr-1"
          variants={variants[variant]}
          transition={{ 
            duration: 0.6,
            type: "spring",
            stiffness: 200,
            damping: 20
          }}
        >
          {word}
        </motion.span>
      ))}
    </motion.div>
  );
};

export default AnimatedText;
