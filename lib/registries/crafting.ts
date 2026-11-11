/**
 * Crafting Registry Contract
 * Atmospheric motion components, specialized visual physics, and interactive crafting layers.
 * Controlled directly via UI Hash URL parameters (not persisted in database).
 */

export interface CraftingItem {
  id: string;
  name: string;
  badge: string;
  description: string;
  bit: number;
  defaultEnabled?: boolean;
}

export const craftingRegistry: Record<string, CraftingItem> = {
  'curtain-parallax': {
    id: 'curtain-parallax',
    name: 'Section Walk-Up Hold Parallax',
    badge: 'Motion Architecture',
    description:
      'The hero section holds firmly in place while the following section with curved SVG transitions walks up and smoothly unveils over it during scroll.',
    bit: 1, // 1 << 0
    defaultEnabled: true,
  },
  'blobs': {
    id: 'blobs',
    name: '3D Shining Glass Liquid Blobs',
    badge: '3D Ambient',
    description:
      'Translucent 3D glass liquid orbs with specular reflections, organic floating physics, and depth between sections. Accessible and SEO-friendly.',
    bit: 2, // 1 << 1
    defaultEnabled: true,
  },
  'section-curves': {
    id: 'section-curves',
    name: 'Organic Section Divider Curves',
    badge: 'Vector Geometry',
    description:
      'Grand organic SVG vector curves rendered seamlessly at the top of contrasting sections with natural transparent underlays and width-wise tone variations.',
    bit: 4, // 1 << 2
    defaultEnabled: true,
  },
};

export function getCraftingItem(id: string): CraftingItem | undefined {
  return craftingRegistry[id];
}

export function getAllCraftingItems(): CraftingItem[] {
  return Object.values(craftingRegistry);
}

// Bit 5 (32) serves as the EXPLICIT_SELECTION_FLAG so that an empty selection ([])
// can be distinguished from mask 0 (which denotes Default: all defaultEnabled items).
const EXPLICIT_FLAG = 32;

/**
 * Converts a list of selected crafting component IDs into a compact integer mask for UI Hash.
 */
export function craftingIdsToMask(enabledIds: string[]): number {
  const allItems = getAllCraftingItems();
  const defaultIds = allItems.filter((i) => i.defaultEnabled).map((i) => i.id);

  // If selection matches default exactly, return 0 (canonical compact representation)
  const isDefault =
    enabledIds.length === defaultIds.length &&
    defaultIds.every((id) => enabledIds.includes(id));
  if (isDefault) return 0;

  let mask = EXPLICIT_FLAG;
  for (const item of allItems) {
    if (enabledIds.includes(item.id)) {
      mask |= item.bit;
    }
  }
  return mask;
}

/**
 * Converts a UI Hash crafting mask back into an array of enabled component IDs.
 */
export function maskToCraftingIds(mask?: number): string[] {
  const allItems = getAllCraftingItems();
  if (!mask || mask === 0) {
    return allItems.filter((i) => i.defaultEnabled).map((i) => i.id);
  }

  // Explicit selection present
  const result: string[] = [];
  for (const item of allItems) {
    if ((mask & item.bit) !== 0) {
      result.push(item.id);
    }
  }
  return result;
}
