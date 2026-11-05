import React from 'react';
import { FooterFourColumn, FooterProps, FooterComponent } from '@/components/footers/Footer0';

export type { FooterProps, FooterComponent };
export { FooterFourColumn };

export interface FooterPreset {
  id: string;
  name: string;
  component: FooterComponent;
}

export const footerRegistry: Record<number, FooterPreset> = {
  0: {
    id: 'footer0',
    name: '4-Column Heritage (Contrast Olive)',
    component: FooterFourColumn,
  },
};

export function getFooterByIndex(index: number): FooterComponent {
  const preset = footerRegistry[index] || footerRegistry[0];
  return preset.component;
}

export function getFooterPresetByIndex(index: number): FooterPreset {
  return footerRegistry[index] || footerRegistry[0];
}
