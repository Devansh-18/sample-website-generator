'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  scale?: number;
  enableGlare?: boolean;
  borderRadius?: string | number;
}

/**
 * 3D Tactile Tilt & Glare Card Component
 * Inspired by the physical hover physics of artisanal editorial websites (e.g. mrspringmrsfresh.com).
 * Dynamically tracks cursor coordinates in 3D perspective with spring dampening and cursor-following ambient glare.
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 7,
  scale = 1.015,
  enableGlare = true,
  borderRadius,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  // Mouse relative normalized coordinates: -0.5 (left/top) to +0.5 (right/bottom)
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth spring dampening so the tilt is fluid and playful rather than jarring
  const springConfig = { stiffness: 280, damping: 22, mass: 0.5 };
  const smoothX = useSpring(x, springConfig);
  const smoothY = useSpring(y, springConfig);

  // 3D rotations based on normalized cursor position
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);

  // Glare position percentage (0% to 100%)
  const glareX = useTransform(smoothX, [-0.5, 0.5], ['0%', '100%']);
  const glareY = useTransform(smoothY, [-0.5, 0.5], ['0%', '100%']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || shouldReduceMotion) return;
    const rect = cardRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    const normX = clientX / rect.width - 0.5;
    const normY = clientY / rect.height - 0.5;

    x.set(normX);
    y.set(normY);
  };

  const handleMouseEnter = () => {
    if (shouldReduceMotion) return;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  if (shouldReduceMotion) {
    return (
      <div
        style={{ borderRadius }}
        className={`h-full w-full flex flex-col ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      style={{ perspective: 1000 }}
      className={`h-full w-full flex flex-col ${className}`}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          borderRadius,
        }}
        animate={{
          scale: isHovered ? scale : 1,
        }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="h-full w-full flex flex-col relative"
      >
        {children}

        {/* Tactile Ambient Glare Spotlight - strictly clipped to matching borderRadius */}
        {enableGlare && (
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none overflow-hidden transition-opacity duration-300 z-30"
            style={{
              borderRadius,
              opacity: isHovered ? 0.16 : 0,
              background: useTransform(
                [glareX, glareY],
                ([latestX, latestY]) =>
                  `radial-gradient(circle at ${latestX} ${latestY}, rgba(255, 255, 255, 0.7) 0%, rgba(255, 255, 255, 0) 65%)`
              ),
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
