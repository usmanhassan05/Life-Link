import React from 'react';
import { motion } from 'framer-motion';

const Card = ({
  children,
  className = '',
  hoverEffect = false,
  onClick,
  ...props
}) => {
  const Component = hoverEffect ? motion.div : 'div';
  const motionProps = hoverEffect
    ? {
        whileHover: { y: -2, transition: { duration: 0.15, ease: 'easeOut' } },
        whileTap: onClick ? { scale: 0.99 } : undefined,
        className: `cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md transition-all ${className}`
      }
    : { className };

  return (
    <Component
      onClick={onClick}
      className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs transition-all ${className}`}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  );
};

export default Card;
