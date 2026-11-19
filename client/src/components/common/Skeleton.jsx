import React from 'react';

const Skeleton = ({ className = '', variant = 'rectangular' }) => {
  const variants = {
    circular: 'rounded-full',
    text: 'rounded h-4',
    rectangular: 'rounded-2xl'
  };

  return (
    <div
      className={`animate-pulse bg-slate-200 dark:bg-slate-800 ${variants[variant] || variants.rectangular} ${className}`}
    />
  );
};

export default Skeleton;
