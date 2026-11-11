/**
 * UI Hash Codec
 * Encodes multi-dimensional UI configuration into a compact, authentic-looking URL hash.
 * Supports both canonical 6-character 32-bit layout hashes (e.g. "1vWnGv") and 7-character
 * extended hashes incorporating dynamic Crafting Components multiselection masks and Catalog presets.
 *
 * 32-Bit Layout Allocations:
 * - themeIndex:    5 bits (0 - 31)
 * - fontIndex:     4 bits (0 - 15)
 * - navbarIndex:   4 bits (0 - 15)
 * - heroIndex:     4 bits (0 - 15)
 * - servicesIndex: 4 bits (0 - 15)
 * - footerIndex:   4 bits (0 - 15)
 * - buttonIndex:   4 bits (0 - 15)
 * - radiusIndex:   3 bits (0 - 7)
 *
 * Extended (41-bit) Allocation:
 * - Layout indices: 32 bits (bits 0..31)
 * - craftingMask:   6 bits (bits 32..37)
 * - catalogIndex:   3 bits (bits 38..40)
 */

export interface UiConfigIndices {
  themeIndex: number;
  fontIndex: number;
  navbarIndex: number;
  heroIndex: number;
  servicesIndex: number;
  footerIndex: number;
  buttonIndex: number;
  radiusIndex: number;
  catalogIndex?: number;
  craftingMask?: number;
}

const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const HASH_LENGTH_32 = 6;
const HASH_LENGTH_EXT = 7;
const HASH_SALT_32 = 0x6d3a95e7; // Reversible 32-bit permutation salt
const HASH_SALT_EXT = BigInt('0x1a7d3a95e74f'); // Reversible 41-bit permutation salt
const MASK_41 = (BigInt(1) << BigInt(41)) - BigInt(1);
const BIG_ZERO = BigInt(0);
const BIG_62 = BigInt(62);
const BIG_17 = BigInt(17);
const BIG_24 = BigInt(24);
const BIG_32 = BigInt(32);
const BIG_38 = BigInt(38);
const BIG_32_MASK = BigInt('0xffffffff');

// Bit widths and masks
const WIDTH_THEME = 5;
const WIDTH_FONT = 4;
const WIDTH_NAVBAR = 4;
const WIDTH_HERO = 4;
const WIDTH_SERVICES = 4;
const WIDTH_FOOTER = 4;
const WIDTH_BUTTON = 4;
const WIDTH_RADIUS = 3;
const WIDTH_CRAFTING = 6;
const WIDTH_CATALOG = 3;

const MASK_THEME = (1 << WIDTH_THEME) - 1;       // 31
const MASK_FONT = (1 << WIDTH_FONT) - 1;         // 15
const MASK_NAVBAR = (1 << WIDTH_NAVBAR) - 1;     // 15
const MASK_HERO = (1 << WIDTH_HERO) - 1;         // 15
const MASK_SERVICES = (1 << WIDTH_SERVICES) - 1; // 15
const MASK_FOOTER = (1 << WIDTH_FOOTER) - 1;     // 15
const MASK_BUTTON = (1 << WIDTH_BUTTON) - 1;     // 15
const MASK_RADIUS = (1 << WIDTH_RADIUS) - 1;     // 7
const MASK_CRAFTING = (1 << WIDTH_CRAFTING) - 1; // 63
const MASK_CATALOG = (1 << WIDTH_CATALOG) - 1;   // 7

const BIG_CRAFTING_MASK = BigInt(MASK_CRAFTING);
const BIG_CATALOG_MASK = BigInt(MASK_CATALOG);

export const DEFAULT_UI_INDICES: UiConfigIndices = {
  themeIndex: 0,
  fontIndex: 0,
  navbarIndex: 0,
  heroIndex: 0,
  servicesIndex: 0,
  footerIndex: 0,
  buttonIndex: 0,
  radiusIndex: 0,
  catalogIndex: 0,
};

function scramble32(num: number): number {
  const x = (num ^ HASH_SALT_32) >>> 0;
  return ((x << 13) | (x >>> 19)) >>> 0;
}

function unscramble32(num: number): number {
  const x = ((num >>> 13) | (num << 19)) >>> 0;
  return (x ^ HASH_SALT_32) >>> 0;
}

function scrambleExt(n: bigint): bigint {
  const x = (n ^ HASH_SALT_EXT) & MASK_41;
  return (((x << BIG_17) | (x >> BIG_24)) & MASK_41);
}

function unscrambleExt(n: bigint): bigint {
  const x = n & MASK_41;
  const unrot = (((x >> BIG_17) | (x << BIG_24)) & MASK_41);
  return (unrot ^ HASH_SALT_EXT) & MASK_41;
}

function intToBase62(num: number, length: number): string {
  let result = '';
  let n = num >>> 0;

  while (n > 0) {
    const remainder = n % 62;
    result = BASE62_CHARS[remainder] + result;
    n = Math.floor(n / 62);
  }

  while (result.length < length) {
    result = '0' + result;
  }

  return result.slice(-length);
}

function base62ToInt(str: string): number {
  let num = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const index = BASE62_CHARS.indexOf(char);
    if (index === -1) {
      return 0;
    }
    num = num * 62 + index;
  }
  return num >>> 0;
}

function bigIntToBase62(n: bigint, length: number): string {
  let res = '';
  let cur = n;
  while (cur > BIG_ZERO) {
    res = BASE62_CHARS[Number(cur % BIG_62)] + res;
    cur = cur / BIG_62;
  }
  while (res.length < length) {
    res = '0' + res;
  }
  return res.slice(-length);
}

function base62ToBigInt(str: string): bigint {
  let n = BIG_ZERO;
  for (let i = 0; i < str.length; i++) {
    const idx = BASE62_CHARS.indexOf(str[i]);
    if (idx === -1) return BIG_ZERO;
    n = n * BIG_62 + BigInt(idx);
  }
  return n;
}

function pack32Layout(config: Partial<UiConfigIndices>): number {
  const t = (config.themeIndex ?? 0) & MASK_THEME;
  const f = (config.fontIndex ?? 0) & MASK_FONT;
  const n = (config.navbarIndex ?? 0) & MASK_NAVBAR;
  const h = (config.heroIndex ?? 0) & MASK_HERO;
  const s = (config.servicesIndex ?? 0) & MASK_SERVICES;
  const ft = (config.footerIndex ?? 0) & MASK_FOOTER;
  const b = (config.buttonIndex ?? 0) & MASK_BUTTON;
  const r = (config.radiusIndex ?? 0) & MASK_RADIUS;

  let packed = 0;
  packed = (packed << WIDTH_THEME) | t;
  packed = (packed << WIDTH_FONT) | f;
  packed = (packed << WIDTH_NAVBAR) | n;
  packed = (packed << WIDTH_HERO) | h;
  packed = (packed << WIDTH_SERVICES) | s;
  packed = (packed << WIDTH_FOOTER) | ft;
  packed = (packed << WIDTH_BUTTON) | b;
  packed = (packed << WIDTH_RADIUS) | r;

  return packed >>> 0;
}

function unpack32Layout(unpacked: number): Omit<UiConfigIndices, 'craftingMask' | 'catalogIndex'> {
  let temp = unpacked;

  const radiusIndex = temp & MASK_RADIUS;
  temp = temp >>> WIDTH_RADIUS;

  const buttonIndex = temp & MASK_BUTTON;
  temp = temp >>> WIDTH_BUTTON;

  const footerIndex = temp & MASK_FOOTER;
  temp = temp >>> WIDTH_FOOTER;

  const servicesIndex = temp & MASK_SERVICES;
  temp = temp >>> WIDTH_SERVICES;

  const heroIndex = temp & MASK_HERO;
  temp = temp >>> WIDTH_HERO;

  const navbarIndex = temp & MASK_NAVBAR;
  temp = temp >>> WIDTH_NAVBAR;

  const fontIndex = temp & MASK_FONT;
  temp = temp >>> WIDTH_FONT;

  const themeIndex = temp & MASK_THEME;

  return {
    themeIndex,
    fontIndex,
    navbarIndex,
    heroIndex,
    servicesIndex,
    footerIndex,
    buttonIndex,
    radiusIndex,
  };
}

/**
 * Encodes UI configuration indices into an authentic, realistic URL hash.
 * If craftingMask or catalogIndex are non-zero, incorporates them into an extended 7-character hash.
 * If both are 0 (default), produces the canonical 6-character hash (e.g. "1vWnGv").
 */
export function encodeUiHash(config: Partial<UiConfigIndices>): string {
  const layout32 = pack32Layout(config);
  const crafting = (config.craftingMask ?? 0) & MASK_CRAFTING;
  const catalog = (config.catalogIndex ?? 0) & MASK_CATALOG;

  if (crafting === 0 && catalog === 0) {
    const scrambled = scramble32(layout32);
    return intToBase62(scrambled, HASH_LENGTH_32);
  }

  // 41-bit extended packing (catalog: 3 bits, crafting: 6 bits, layout: 32 bits)
  const extra = (BigInt(catalog) << BigInt(WIDTH_CRAFTING)) | BigInt(crafting);
  const packed41 = (extra << BIG_32) | BigInt(layout32);
  const scrambled = scrambleExt(packed41);
  return bigIntToBase62(scrambled, HASH_LENGTH_EXT);
}

/**
 * Decodes a compact short string back into UI configuration indices.
 * Safely recovers with default indices if hash is malformed.
 */
export function decodeUiHash(hash: string): UiConfigIndices {
  if (!hash || typeof hash !== 'string' || hash.length < 1) {
    return { ...DEFAULT_UI_INDICES };
  }

  // Backward compatibility: if user visits legacy '00000', map to default
  if (hash === '00000' || hash === '0') {
    return { ...DEFAULT_UI_INDICES };
  }

  // Validate characters are strictly alphanumeric Base62
  if (!/^[0-9a-zA-Z]+$/.test(hash)) {
    return { ...DEFAULT_UI_INDICES };
  }

  // Standard 6-character 32-bit hash (including legacy hashes like '1vWnGv')
  if (hash.length <= HASH_LENGTH_32) {
    const rawInt = base62ToInt(hash);
    const unpacked = unscramble32(rawInt);
    const layout = unpack32Layout(unpacked);
    return {
      ...layout,
      catalogIndex: 0,
    };
  }

  // Extended 41-bit hash (catalogIndex + craftingMask + layout)
  const rawBig = base62ToBigInt(hash);
  const unpacked41 = unscrambleExt(rawBig);
  const layout32 = Number(unpacked41 & BIG_32_MASK);
  const craftingMask = Number((unpacked41 >> BIG_32) & BIG_CRAFTING_MASK);
  const catalogIndex = Number((unpacked41 >> BIG_38) & BIG_CATALOG_MASK);

  const layout = unpack32Layout(layout32);
  const result: UiConfigIndices = {
    ...layout,
    catalogIndex,
  };
  if (craftingMask > 0) {
    result.craftingMask = craftingMask;
  }
  return result;
}
