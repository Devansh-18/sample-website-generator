'use client';

import React, { useEffect, useRef, useState } from 'react';

interface SectionWalkUpHoldProps {
  enabled?: boolean;
  children: React.ReactNode;
  className?: string;
  zIndex?: number;
  /**
   * Pixels the bottom of the held section should scroll past before locking into
   * sticky position on mobile screens. Default: 36px.
   */
  bottomClearance?: number;
}

/**
 * SectionWalkUpHold
 * Stacking / Overlapping Section Scroll Parallax (Curtain Effect).
 * 
 * - Desktop (>= 768px): 100% pure CSS (md:sticky md:-top-30 md:min-h-screen). Zero JS during scroll.
 * - Mobile (< 768px): useEffect calculates the exact negative top offset on mount/resize so that
 *   the entire section (including cards at the bottom) fully scrolls into view before locking.
 *   Once locked, the subsequent section walks up over it like a curtain.
 * - Hardware accelerated: 100% handled on browser compositor thread. Zero scroll event listeners.
 */
export function SectionWalkUpHold({
  enabled = true,
  children,
  className = '',
  zIndex,
  bottomClearance = 36,
}: SectionWalkUpHoldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mobileStickyTop, setMobileStickyTop] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const calculateMobileSticky = () => {
      // Desktop is purely managed via Tailwind CSS media query classes
      if (typeof window === 'undefined' || window.innerWidth >= 768) {
        setMobileStickyTop(null);
        return;
      }

      if (!containerRef.current) return;

      const elementHeight = containerRef.current.offsetHeight;
      const viewportHeight = window.innerHeight;

      // When section is taller than mobile viewport, stick only once its bottom
      // has scrolled into view and passed the bottom by bottomClearance px
      if (elementHeight > viewportHeight) {
        const topOffset = viewportHeight - elementHeight - bottomClearance;
        setMobileStickyTop(topOffset);
      } else {
        // Fits within mobile viewport: pin at top
        setMobileStickyTop(0);
      }
    };

    calculateMobileSticky();

    window.addEventListener('resize', calculateMobileSticky, { passive: true });
    window.addEventListener('orientationchange', calculateMobileSticky, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        calculateMobileSticky();
      });
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', calculateMobileSticky);
      window.removeEventListener('orientationchange', calculateMobileSticky);
      resizeObserver?.disconnect();
    };
  }, [enabled, bottomClearance]);

  if (!enabled) {
    return <div className={`relative w-full ${className}`}>{children}</div>;
  }

  // Mobile style: sets sticky with calculated top offset.
  // Desktop style: remains undefined so pure CSS classes take over without interference.
  const mobileStyle: React.CSSProperties | undefined =
    mobileStickyTop !== null
      ? {
          position: 'sticky',
          top: `${mobileStickyTop}px`,
        }
      : undefined;

  return (
    <div
      ref={containerRef}
      style={{
        ...mobileStyle,
        ...(zIndex !== undefined ? { zIndex } : {}),
      }}
      className={`relative md:sticky md:-top-30 ${
        zIndex !== undefined ? '' : 'z-0'
      } md:min-h-screen w-full flex flex-col justify-center ${className}`}
    >
      {children}
    </div>
  );
}

interface SectionWalkUpRevealProps {
  enabled?: boolean;
  children: React.ReactNode;
  className?: string;
  zIndex?: number;
}

/**
 * SectionWalkUpReveal
 * The subsequent section with a higher z-index (z-10) and elevation drop-shadow
 * that scrolls upward and smoothly covers the preceding sticky section.
 */
export function SectionWalkUpReveal({
  enabled = true,
  children,
  className = '',
  zIndex,
}: SectionWalkUpRevealProps) {
  return (
    <div
      style={zIndex !== undefined ? { zIndex } : undefined}
      className={`relative ${zIndex !== undefined ? '' : 'z-10'} ${
        enabled ? '[filter:drop-shadow(0_-16px_20px_rgba(0,0,0,0.18))]' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
