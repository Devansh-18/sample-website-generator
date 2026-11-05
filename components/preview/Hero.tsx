import React from 'react';
import { HeroSplitShowcase, HeroProps } from '@/lib/registries/heroes';

export type { HeroProps };

export function StandardHero(props: HeroProps) {
  return <HeroSplitShowcase {...props} />;
}
