'use client';

import React from 'react';
import { TiltCard } from '@/components/motion/TiltCard';
import { CardShellProps } from './types';

/**
 * Architectural Silhouette for Card1:
 * Two opposite diagonal corners are stylized architectural sharp corners (top-right & bottom-left),
 * while the other two are generous organic curves (top-left & bottom-right).
 */
const CARD1_RADIUS =
  'calc(var(--radius) * 1.75) 0px calc(var(--radius) * 1.75) 0px';

/**
 * Card1: 3D Perspective Tilt Card Preset (Preset 1)
 *
 * Encapsulates:
 * - Fluid 3D perspective cursor tracking and dynamic glare spotlight via TiltCard.
 * - Architectural asymmetrical silhouette (two corners sharp, two corners curved).
 * - Anti-aliased alpha-aware clipping preventing rectangular shadow/glare artifacts.
 * - Standardized responsive padding (p-6 sm:p-7 md:p-8) preventing clipped borders.
 * - Unified CSS custom properties: var(--radius), var(--card-bg), var(--border), var(--accent).
 */
export function Card1({
  children,
  className = '',
  glowEffect = true,
  style,
  ...rest
}: CardShellProps) {
  return (
    <TiltCard
      maxTilt={6}
      scale={1.02}
      enableGlare={glowEffect}
      borderRadius={CARD1_RADIUS}
      className={`h-full w-full flex flex-col ${className}`}
    >
      <div
        style={{
          borderRadius: CARD1_RADIUS,
          backgroundColor: 'var(--card-bg, #ffffff)',
          color: 'var(--text, #294124)',
          ...style,
        }}
        className="h-full w-full p-6 sm:p-7 md:p-8 border border-(--border) flex flex-col justify-between group transition-all duration-300 hover:border-(--accent) hover:shadow-xl hover:shadow-(--accent)/10 relative overflow-hidden"
        {...rest}
      >
        <div className="relative z-10 flex-1 flex flex-col justify-between h-full">
          {children}
        </div>
      </div>
    </TiltCard>
  );
}

export default Card1;
