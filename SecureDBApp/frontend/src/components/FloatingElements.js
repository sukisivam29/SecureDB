import React from 'react';
import { motion } from 'framer-motion';

const FloatingElements = () => {
  const elements = Array.from({ length: 6 }, (_, i) => i);

  return (
    <div className="floating-elements">
      {elements.map((i) => (
        <motion.div
          key={i}
          className={`floating-element floating-element-${i + 1}`}
          animate={{
            y: [0, -20, 0],
            x: [0, 10, 0],
            rotate: [0, 5, 0],
          }}
          transition={{
            duration: 4 + i * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.8,
          }}
        />
      ))}
    </div>
  );
};

export default FloatingElements;
