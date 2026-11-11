'use client';

import React from 'react';
import { MotionHoverCard } from '@/components/motion/MotionHoverCard';
import { CardShellProps } from './types';

/**
 * Card0: Artisanal Media & Surface Preset (Preset 0)
 *
 * Encapsulates:
 * - Equal-height micro-lift hover and warm corner glow via MotionHoverCard.
 * - Standardized responsive padding (p-6 sm:p-7 md:p-8) preventing clipped borders.
 * - Unified CSS custom properties: var(--radius), var(--card-bg), var(--border), var(--accent).
 */
export function Card0({
  children,
  className = '',
  glowEffect = true,
  style,
  ...rest
}: CardShellProps) {
  return (
    <MotionHoverCard className={`h-full w-full flex flex-col ${className}`}>
      <div
        style={{
          borderRadius: 'var(--radius)',
          backgroundColor: 'var(--card-bg, #ffffff)',
          color: 'var(--text, #294124)',
          ...style,
        }}
        className="h-full w-full p-6 sm:p-7 md:p-8 border border-(--border) flex flex-col justify-between group transition-all duration-300 hover:border-(--accent) hover:shadow-xl hover:shadow-stone-900/5 relative overflow-hidden"
        {...rest}
      >
        {glowEffect && (
          <div className="absolute top-0 right-0 w-28 h-28 bg-(--accent)/10 rounded-bl-full pointer-events-none transition-transform duration-300 group-hover:scale-125" />
        )}
        <div className="relative z-10 flex-1 flex flex-col justify-between h-full">
          {children}
        </div>
      </div>
    </MotionHoverCard>
  );
}

export default Card0;
