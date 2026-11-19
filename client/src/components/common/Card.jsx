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
        whileHover: { y: -5, transition: { duration: 0.2, ease: 'easeOut' } },
        whileTap: onClick ? { scale: 0.985 } : undefined,
        className: `cursor-pointer hover:border-brand-400/80 hover:shadow-xl hover:shadow-brand-500/10 transition-all ${className}`
      }
    : { className };

  return (
    <Component
      onClick={onClick}
      className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm shadow-slate-200/40 dark:shadow-none transition-all ${className}`}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  );
};

export default Card;
