import React from 'react';
import { HeroSplitShowcase, HeroProps, HeroComponent } from '@/components/heroes/Hero0';

export type { HeroProps, HeroComponent };
export { HeroSplitShowcase };

export interface HeroPreset {
  id: string;
  name: string;
  component: HeroComponent;
}

export const heroRegistry: Record<number, HeroPreset> = {
  0: {
    id: 'hero0',
    name: 'Split Showcase (Editorial & Imagery)',
    component: HeroSplitShowcase,
  },
};

export function getHeroByIndex(index: number): HeroComponent {
  const preset = heroRegistry[index] || heroRegistry[0];
  return preset.component;
}

export function getHeroPresetByIndex(index: number): HeroPreset {
  return heroRegistry[index] || heroRegistry[0];
}
