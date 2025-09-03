import React from 'react';
import { motion } from 'framer-motion';

const AnimatedNumber = ({ value, delay = 0, formatter = null }) => {
  const displayValue = formatter ? formatter(value) : value.toLocaleString();

  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.5, 
        delay: delay,
        ease: "easeOut"
      }}
    >
      {displayValue}
    </motion.span>
  );
};

export default AnimatedNumber;
