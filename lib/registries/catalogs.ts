import React from 'react';
import { Catalog0 } from '@/components/catalogs/Catalog0';
import { CatalogComponent, CatalogPreset } from '@/components/catalogs/types';

export const catalogRegistry: Record<number, CatalogPreset> = {
  0: {
    id: 'catalog0',
    name: 'Classic Dot-Leader Menu / Artisanal Catalog',
    component: Catalog0,
  },
};

export function getCatalogByIndex(index: number): CatalogComponent {
  const preset = catalogRegistry[index] || catalogRegistry[0];
  return preset.component;
}

export function getCatalogPresetByIndex(index: number): CatalogPreset {
  return catalogRegistry[index] || catalogRegistry[0];
}

