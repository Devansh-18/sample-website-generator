import { type Variants } from 'framer-motion';

export interface AnimationPreset {
  id: string;
  name: string;
  fadeUpVariants: Variants;
  staggerContainer: Variants;
  hoverCard: {
    y?: number;
    scale?: number;
    transition: { duration: number; ease: string };
  };
}

export const animationRegistry: Record<number, AnimationPreset> = {
  0: {
    id: 'gentle-artisanal',
    name: 'Gentle Artisanal (Subtle & Tactile)',
    fadeUpVariants: {
      hidden: { opacity: 0, y: 16 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.55, ease: [0.25, 0.1, 0.25, 1.0] },
      },
    },
    staggerContainer: {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.05 },
      },
    },
    hoverCard: {
      y: -5,
      transition: { duration: 0.25, ease: 'easeOut' },
    },
  },
  1: {
    id: 'crisp-snappy',
    name: 'Crisp Snappy',
    fadeUpVariants: {
      hidden: { opacity: 0, y: 8 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.3, ease: 'easeOut' },
      },
    },
    staggerContainer: {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { staggerChildren: 0.05 },
      },
    },
    hoverCard: {
      y: -2,
      transition: { duration: 0.15, ease: 'easeOut' },
    },
  },
  2: {
    id: 'reduced-motion',
    name: 'Accessible (Fade Only)',
    fadeUpVariants: {
      hidden: { opacity: 0, y: 0 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.2 },
      },
    },
    staggerContainer: {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { staggerChildren: 0.04 },
      },
    },
    hoverCard: {
      y: 0,
      transition: { duration: 0.1, ease: 'easeOut' },
    },
  },
};

export function getAnimationByIndex(index: number): AnimationPreset {
  return animationRegistry[index] || animationRegistry[0];
}
