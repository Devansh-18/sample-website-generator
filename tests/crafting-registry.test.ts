import { describe, it, expect, vi } from 'vitest';

vi.mock('next/font/google', () => ({
  Plus_Jakarta_Sans: () => ({ variable: '--font-jakarta', className: 'font-jakarta' }),
  Proza_Libre: () => ({ variable: '--font-proza', className: 'font-proza' }),
}));

import {
  craftingRegistry,
  getAllCraftingItems,
  getCraftingItem,
} from '../lib/registries/crafting';
import { getAllRegistryOptions } from '../lib/registries';

describe('Crafting Components Registry', () => {
  it('registers core visual crafting and motion items', () => {
    const items = getAllCraftingItems();
    expect(items.length).toBeGreaterThanOrEqual(2);

    const ids = items.map((i) => i.id);
    expect(ids).toContain('curtain-parallax');
    expect(ids).toContain('blobs');
    expect(ids).toContain('section-curves');
  });

  it('provides complete metadata for each crafting item', () => {
    const items = getAllCraftingItems();
    for (const item of items) {
      expect(item.id).toBeTruthy();
      expect(item.name).toBeTruthy();
      expect(item.badge).toBeTruthy();
      expect(item.description).toBeTruthy();
    }
  });

  it('retrieves single item by id through getCraftingItem', () => {
    const parallax = getCraftingItem('curtain-parallax');
    expect(parallax).toBeDefined();
    expect(parallax?.name).toBe('Section Walk-Up Hold Parallax');

    const blobs = getCraftingItem('blobs');
    expect(blobs).toBeDefined();
    expect(blobs?.name).toBe('3D Shining Glass Liquid Blobs');

    const curves = getCraftingItem('section-curves');
    expect(curves).toBeDefined();
    expect(curves?.name).toBe('Organic Section Divider Curves');

    const nonExistent = getCraftingItem('non-existent-crafting');
    expect(nonExistent).toBeUndefined();
  });

  it('exposes crafting items dynamically through getAllRegistryOptions()', () => {
    const options = getAllRegistryOptions();
    expect(options.crafting).toEqual(getAllCraftingItems());
  });
});
