'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface MotionStaggerProps {
  children: React.ReactNode;
  staggerDelay?: number;
  className?: string;
}

export function MotionStagger({
  children,
  staggerDelay = 0.1,
  className = '',
}: MotionStaggerProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-50px' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionStaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={`h-full flex flex-col ${className}`}>{children}</div>;
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' as const },
    },
  };

  return (
    <motion.div variants={itemVariants} className={`h-full flex flex-col ${className}`}>
      {children}
    </motion.div>
  );
}
