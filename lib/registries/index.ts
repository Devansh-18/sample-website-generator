export * from './themes';
export * from './fonts';
export * from './components';
export * from './navbars';
export * from './heroes';
export * from './cards';
export * from './footers';
export * from './buttons';
export * from './crafting';
export * from './catalogs';

import { themeRegistry } from './themes';
import { fontRegistry } from './fonts';
import { radiusRegistry } from './components';
import { navbarRegistry } from './navbars';
import { heroRegistry } from './heroes';
import { cardRegistry } from './cards';
import { footerRegistry } from './footers';
import { buttonRegistry } from './buttons';
import { catalogRegistry } from './catalogs';
import { getAllCraftingItems, CraftingItem } from './crafting';

export interface RegistryOption {
  index: number;
  id: string;
  name: string;
}

export interface AllRegistryOptions {
  themes: RegistryOption[];
  fonts: RegistryOption[];
  navbars: RegistryOption[];
  heroes: RegistryOption[];
  services: RegistryOption[];
  footers: RegistryOption[];
  buttons: RegistryOption[];
  radiuses: RegistryOption[];
  catalogs: RegistryOption[];
  crafting: CraftingItem[];
}

export function getAllRegistryOptions(): AllRegistryOptions {
  return {
    themes: Object.entries(themeRegistry).map(([idx, item]) => ({
      index: Number(idx),
      id: item.id,
      name: item.name,
    })),
    fonts: Object.entries(fontRegistry).map(([idx, item]) => ({
      index: Number(idx),
      id: item.id,
      name: item.name,
    })),
    navbars: Object.entries(navbarRegistry).map(([idx, item]) => ({
      index: Number(idx),
      id: item.id,
      name: item.name,
    })),
    heroes: Object.entries(heroRegistry).map(([idx, item]) => ({
      index: Number(idx),
      id: item.id,
      name: item.name,
    })),
    services: Object.entries(cardRegistry).map(([idx, item]) => ({
      index: Number(idx),
      id: item.id,
      name: item.name,
    })),
    footers: Object.entries(footerRegistry).map(([idx, item]) => ({
      index: Number(idx),
      id: item.id,
      name: item.name,
    })),
    buttons: Object.entries(buttonRegistry).map(([idx, item]) => ({
      index: Number(idx),
      id: item.id,
      name: item.name,
    })),
    radiuses: Object.entries(radiusRegistry).map(([idx, item]) => ({
      index: Number(idx),
      id: item.id,
      name: item.name,
    })),
    catalogs: Object.entries(catalogRegistry).map(([idx, item]) => ({
      index: Number(idx),
      id: item.id,
      name: item.name,
    })),
    crafting: getAllCraftingItems(),
  };
}

