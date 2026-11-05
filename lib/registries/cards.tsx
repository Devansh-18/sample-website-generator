import React from 'react';
import {
  CardArtisanalMedia,
  FeatureCardData,
  FeatureCardProps,
  FeatureCardComponent,
} from '@/components/cards/Card0';

export type { FeatureCardData, FeatureCardProps, FeatureCardComponent };
export { CardArtisanalMedia };

export interface CardPreset {
  id: string;
  name: string;
  component: FeatureCardComponent;
}

export const cardRegistry: Record<number, CardPreset> = {
  0: {
    id: 'card0',
    name: 'Artisanal Media Card (Equal Height & Micro-Lift)',
    component: CardArtisanalMedia,
  },
};

export function getCardByIndex(index: number): FeatureCardComponent {
  const preset = cardRegistry[index] || cardRegistry[0];
  return preset.component;
}

export function getCardPresetByIndex(index: number): CardPreset {
  return cardRegistry[index] || cardRegistry[0];
}
