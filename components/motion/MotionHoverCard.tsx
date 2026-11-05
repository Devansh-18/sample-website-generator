'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface MotionHoverCardProps {
  children: React.ReactNode;
  className?: string;
}

export function MotionHoverCard({ children, className = '' }: MotionHoverCardProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={`h-full flex flex-col ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
      className={`h-full flex flex-col ${className}`}
    >
      {children}
    </motion.div>
  );
}
