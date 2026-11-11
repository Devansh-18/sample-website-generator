import React from 'react';
import { BusinessCatalog } from '@/lib/contracts/business.contract';

export interface CatalogProps {
  catalog?: BusinessCatalog;
  headingClass?: string;
  businessName?: string;
}

export type CatalogComponent = React.ComponentType<CatalogProps>;

export interface CatalogPreset {
  id: string;
  name: string;
  component: CatalogComponent;
}

