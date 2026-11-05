/**
 * UI Hash Codec
 * Encodes multi-dimensional UI configuration into a compact, authentic-looking URL hash.
 * Uses reversible non-linear bit permutation and Base62 encoding so that even default
 * zero-indices produce an authentic, non-trivial hash string (e.g. "v7Kq9B") and never
 * boring padded zeroes ("00000" or "00010").
 *
 * 32-Bit Allocations:
 * - themeIndex:    5 bits (0 - 31)
 * - fontIndex:     4 bits (0 - 15)
 * - navbarIndex:   4 bits (0 - 15)
 * - heroIndex:     4 bits (0 - 15)
 * - servicesIndex: 4 bits (0 - 15)
 * - footerIndex:   4 bits (0 - 15)
 * - buttonIndex:   4 bits (0 - 15)
 * - radiusIndex:   3 bits (0 - 7)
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
}

const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const HASH_LENGTH = 6;
const HASH_SALT = 0x6d3a95e7; // Reversible permutation salt

// Bit widths and masks
const WIDTH_THEME = 5;
const WIDTH_FONT = 4;
const WIDTH_NAVBAR = 4;
const WIDTH_HERO = 4;
const WIDTH_SERVICES = 4;
const WIDTH_FOOTER = 4;
const WIDTH_BUTTON = 4;
const WIDTH_RADIUS = 3;

const MASK_THEME = (1 << WIDTH_THEME) - 1;       // 31
const MASK_FONT = (1 << WIDTH_FONT) - 1;         // 15
const MASK_NAVBAR = (1 << WIDTH_NAVBAR) - 1;     // 15
const MASK_HERO = (1 << WIDTH_HERO) - 1;         // 15
const MASK_SERVICES = (1 << WIDTH_SERVICES) - 1; // 15
const MASK_FOOTER = (1 << WIDTH_FOOTER) - 1;     // 15
const MASK_BUTTON = (1 << WIDTH_BUTTON) - 1;     // 15
const MASK_RADIUS = (1 << WIDTH_RADIUS) - 1;     // 7

export const DEFAULT_UI_INDICES: UiConfigIndices = {
  themeIndex: 0,
  fontIndex: 0,
  navbarIndex: 0,
  heroIndex: 0,
  servicesIndex: 0,
  footerIndex: 0,
  buttonIndex: 0,
  radiusIndex: 0,
};

function scramble(num: number): number {
  const x = (num ^ HASH_SALT) >>> 0;
  return ((x << 13) | (x >>> 19)) >>> 0;
}

function unscramble(num: number): number {
  const x = ((num >>> 13) | (num << 19)) >>> 0;
  return (x ^ HASH_SALT) >>> 0;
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

/**
 * Encodes UI configuration indices into an authentic, realistic URL hash.
 */
export function encodeUiHash(config: Partial<UiConfigIndices>): string {
  const t = (config.themeIndex ?? 0) & MASK_THEME;
  const f = (config.fontIndex ?? 0) & MASK_FONT;
  const n = (config.navbarIndex ?? 0) & MASK_NAVBAR;
  const h = (config.heroIndex ?? 0) & MASK_HERO;
  const s = (config.servicesIndex ?? 0) & MASK_SERVICES;
  const ft = (config.footerIndex ?? 0) & MASK_FOOTER;
  const b = (config.buttonIndex ?? 0) & MASK_BUTTON;
  const r = (config.radiusIndex ?? 0) & MASK_RADIUS;

  // Pack into a single 32-bit unsigned integer
  let packed = 0;
  packed = (packed << WIDTH_THEME) | t;
  packed = (packed << WIDTH_FONT) | f;
  packed = (packed << WIDTH_NAVBAR) | n;
  packed = (packed << WIDTH_HERO) | h;
  packed = (packed << WIDTH_SERVICES) | s;
  packed = (packed << WIDTH_FOOTER) | ft;
  packed = (packed << WIDTH_BUTTON) | b;
  packed = (packed << WIDTH_RADIUS) | r;

  const scrambled = scramble(packed >>> 0);
  return intToBase62(scrambled, HASH_LENGTH);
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

  const rawInt = base62ToInt(hash);
  const unpacked = unscramble(rawInt);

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
