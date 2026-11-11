'use client';

import React, { useId } from 'react';

export type SectionDividerVariant =
  | 'organic-wave'
  | 'soft-curve'
  | 'layered-peaks'
  | 'gradient-wave'
  | 'slant';

export interface SectionDividerProps {
  variant?: SectionDividerVariant;
  fillColor?: string;       // Primary fill color matching the incoming section body (e.g. "var(--primary)", "var(--background)")
  secondaryColor?: string;  // Secondary shade for dual-tone curves across width (e.g. "var(--secondary)", "var(--accent)")
  backgroundColor?: string; // Optional background color, defaults to 'transparent' for natural layer underlays
  flip?: boolean;           // Optional vertical inversion
  height?: number;          // SVG height in pixels (default 76 to 96)
  /**
   * When true, pulls the divider upward over the preceding section by its exact fluid height
   * and applies an overlap guard to ensure 0px gap and 100% mathematical alignment
   * across all screen sizes (mobile, tablet, desktop).
   */
  overlap?: boolean;
  className?: string;
}

/**
 * SectionDivider Component (Crafting Registry)
 * High-performance, SEO-friendly vector curve divider rendered at section boundaries.
 * 
 * - Seamless alignment: Uses exact responsive height calculations to prevent gaps or drift.
 * - Subpixel-perfect: Guards against fractional pixel anti-aliasing seams on HiDPI/Retina screens.
 * - Zero JS scroll overhead: Pure CSS SVG geometry rendered on GPU.
 */
export function SectionDivider({
  variant = 'organic-wave',
  fillColor = 'var(--background)',
  secondaryColor = 'var(--secondary)',
  backgroundColor = 'transparent',
  flip = false,
  height,
  overlap = false,
  className = '',
}: SectionDividerProps) {
  const transform = flip ? 'scale(1, -1)' : undefined;
  const uniqueId = useId().replace(/:/g, '');
  const gradientId = `wave-grad-${uniqueId}`;

  // Automatically fluid responsive height: clamp(40px, 6vw, maxHeight)
  // On mobile (375px) it scales to 40px; on desktop (1440px) it scales to 88-96px
  const maxHeight = height || 88;
  const responsiveHeight = `clamp(40px, 6vw, ${maxHeight}px)`;

  const style: React.CSSProperties = {
    height: responsiveHeight,
    backgroundColor,
    ...(overlap
      ? {
          marginTop: `calc(-1 * ${responsiveHeight})`,
          marginBottom: '-1px', // 1px overlap guard completely eliminates subpixel seams
        }
      : {
          marginBottom: '-1px', // Guard against bottom hairline gap in in-flow placement
        }),
  };

  return (
    <div
      aria-hidden="true"
      style={style}
      className={`w-full overflow-hidden leading-none select-none pointer-events-none relative z-10 ${className}`}
    >
      <svg
        viewBox="0 0 1440 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="w-full h-full block"
        style={{ transform }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={secondaryColor} />
            <stop offset="55%" stopColor={secondaryColor} stopOpacity={0.9} />
            <stop offset="100%" stopColor={fillColor} />
          </linearGradient>
        </defs>

        {/* 1. Grand Sweeping Organic Wave (Single continuous S-curve with deep curvature) */}
        {variant === 'organic-wave' && (
          <path
            d="M 0,95 C 440,185 920,-20 1440,85 L 1440,162 L 0,162 Z"
            fill={fillColor}
          />
        )}

        {/* 2. Deep Organic Scoop / Arch (Sweeping bowl curvature) */}
        {variant === 'soft-curve' && (
          <path
            d="M 0,25 C 400,165 1040,165 1440,25 L 1440,162 L 0,162 Z"
            fill={fillColor}
          />
        )}

        {/* 3. Dual-Shade Grand Curve (Displays primary and secondary shades at different places of width) */}
        {variant === 'layered-peaks' && (
          <>
            {/* Secondary shade under-layer visible along the left and center of the curve */}
            <path
              d="M 0,55 C 460,165 920,-10 1440,45 L 1440,162 L 0,162 Z"
              fill={secondaryColor}
            />
            {/* Primary foreground curve sweeping across in front */}
            <path
              d="M 0,100 C 420,185 880,-15 1440,85 L 1440,162 L 0,162 Z"
              fill={fillColor}
            />
          </>
        )}

        {/* 4. Gradient Wave (Smooth width-wise color transition from secondary to primary across width) */}
        {variant === 'gradient-wave' && (
          <path
            d="M 0,95 C 440,185 920,-20 1440,85 L 1440,162 L 0,162 Z"
            fill={`url(#${gradientId})`}
          />
        )}

        {/* 5. Minimalist Slant */}
        {variant === 'slant' && (
          <path
            d="M 0,100 L 1440,20 L 1440,162 L 0,162 Z"
            fill={fillColor}
          />
        )}
      </svg>
    </div>
  );
}

export interface SectionBottomSpacerProps {
  height?: number;
  className?: string;
}

/**
 * SectionBottomSpacer Component (Crafting Registry)
 * Provides exact fluid responsive bottom spacing inside section i matching the height
 * of the incoming SectionDivider on section (i+1).
 * 
 * - Seamless alignment: Ensures the section's background extends under the transparent curve.
 * - Prevents the sticky hero/parallax layer from showing through the transparent SVG area.
 * - Subpixel-perfect: Guards against gaps on all breakpoints with zero JS overhead.
 */
export function SectionBottomSpacer({
  height = 88,
  className = '',
}: SectionBottomSpacerProps) {
  const responsiveHeight = `clamp(40px, 6vw, ${height}px)`;
  return (
    <div
      aria-hidden="true"
      style={{ height: responsiveHeight }}
      className={`w-full overflow-hidden leading-none select-none pointer-events-none ${className}`}
    />
  );
}
