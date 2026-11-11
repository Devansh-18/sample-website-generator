'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface GlassBlob3DProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  shape?: 0 | 1 | 2 | 3;
  className?: string;
  floatDelay?: number;
  floatDuration?: number;
}

const SHAPE_RADII: Record<number, string> = {
  0: '62% 38% 46% 54% / 60% 35% 65% 40%',
  1: '38% 62% 63% 37% / 41% 44% 56% 59%',
  2: '54% 46% 38% 62% / 49% 70% 30% 51%',
  3: '70% 30% 50% 50% / 30% 60% 40% 70%',
};

const SIZE_STYLES: Record<string, string> = {
  sm: 'w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36',
  md: 'w-28 h-28 sm:w-40 sm:h-40 md:w-56 md:h-56',
  lg: 'w-36 h-36 sm:w-52 sm:h-52 md:w-80 md:h-80',
  xl: 'w-48 h-48 sm:w-64 sm:h-64 md:w-96 md:h-96 lg:w-112 lg:h-112',
};

/**
 * 3D Shining Glass Blob Component
 * Transparent, 3D spherical liquid glass element with subtle dual-tone accents
 * blending theme primary and secondary colors along its refractive contours.
 * Features specular surface shine, delicate rim reflections, and soothing floating motion.
 * Completely transparent interior (no backdrop blur) so underlying text remains 100% visible and unblocked.
 * Purely decorative: strictly hidden from screen readers and web crawlers for 100% SEO validity.
 */
export function GlassBlob3D({
  size = 'md',
  shape = 0,
  className = '',
  floatDelay = 0,
  floatDuration = 7,
}: GlassBlob3DProps) {
  const shouldReduceMotion = useReducedMotion();
  const borderRadius = SHAPE_RADII[shape] || SHAPE_RADII[0];
  const sizeClass = SIZE_STYLES[size] || SIZE_STYLES.md;

  const innerBlob = (
    <div
      style={{
        borderRadius,
        background:
          'linear-gradient(135deg, color-mix(in srgb, var(--primary) 8%, transparent) 0%, color-mix(in srgb, var(--secondary) 8%, transparent) 100%)',
        border: '1.5px solid rgba(255, 255, 255, 0.45)',
        boxShadow:
          'inset -6px -6px 18px color-mix(in srgb, var(--primary) 15%, transparent), inset 6px 6px 14px rgba(255, 255, 255, 0.55), 0 10px 28px -8px rgba(0, 0, 0, 0.08)',
      }}
      className="w-full h-full relative overflow-hidden pointer-events-none select-none"
    >
      {/* 3D Specular Highlight (Top-left intense shine reflection) */}
      <div
        aria-hidden="true"
        style={{
          borderRadius,
          background:
            'radial-gradient(circle at 28% 26%, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.15) 22%, transparent 55%)',
        }}
        className="absolute inset-0 pointer-events-none"
      />

      {/* 3D Secondary Rim Glow (Bottom-right reflection in secondary tone) */}
      <div
        aria-hidden="true"
        style={{
          borderRadius,
          background:
            'radial-gradient(circle at 75% 75%, color-mix(in srgb, var(--secondary) 25%, rgba(255, 255, 255, 0.35)) 0%, transparent 42%)',
        }}
        className="absolute inset-0 pointer-events-none"
      />
    </div>
  );

  if (shouldReduceMotion) {
    return (
      <div
        aria-hidden="true"
        role="presentation"
        className={`${sizeClass} pointer-events-none select-none ${className}`}
      >
        {innerBlob}
      </div>
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      role="presentation"
      animate={{
        y: [0, -12, 0],
        x: [0, 6, 0],
        rotate: [0, 4, 0],
      }}
      transition={{
        duration: floatDuration,
        delay: floatDelay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={`${sizeClass} pointer-events-none select-none ${className}`}
    >
      {innerBlob}
    </motion.div>
  );
}

