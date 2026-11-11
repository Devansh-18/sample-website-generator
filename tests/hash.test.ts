import { describe, it, expect } from 'vitest';
import { encodeUiHash, decodeUiHash, DEFAULT_UI_INDICES, UiConfigIndices } from '../lib/ui-hash';

describe('UI Short Hash Codec', () => {
  it('encodes default config to an authentic, non-zero hash string', () => {
    const hash = encodeUiHash(DEFAULT_UI_INDICES);
    expect(hash).toHaveLength(6);
    expect(hash).not.toBe('000000');
    expect(hash).not.toBe('00000');
    expect(decodeUiHash(hash)).toEqual(DEFAULT_UI_INDICES);
  });

  it('correctly roundtrips arbitrary indices including buttonIndex', () => {
    const input: UiConfigIndices = {
      themeIndex: 3,
      fontIndex: 2,
      navbarIndex: 1,
      heroIndex: 2,
      servicesIndex: 1,
      footerIndex: 2,
      buttonIndex: 1,
      radiusIndex: 1,
      catalogIndex: 0,
    };

    const hash = encodeUiHash(input);
    expect(hash).toHaveLength(6);
    expect(hash).not.toContain('-');

    const decoded = decodeUiHash(hash);
    expect(decoded).toEqual(input);
  });

  it('correctly roundtrips max boundary values for all 8 bitfields', () => {
    const maxInput: UiConfigIndices = {
      themeIndex: 31,
      fontIndex: 15,
      navbarIndex: 15,
      heroIndex: 15,
      servicesIndex: 15,
      footerIndex: 15,
      buttonIndex: 15,
      radiusIndex: 7,
      catalogIndex: 0,
    };

    const hash = encodeUiHash(maxInput);
    expect(hash).toHaveLength(6);

    const decoded = decodeUiHash(hash);
    expect(decoded).toEqual(maxInput);
  });

  it('safely recovers with default indices on legacy 00000 or empty hash', () => {
    expect(decodeUiHash('00000')).toEqual(DEFAULT_UI_INDICES);
    expect(decodeUiHash('')).toEqual(DEFAULT_UI_INDICES);
    expect(decodeUiHash(null as unknown as string)).toEqual(DEFAULT_UI_INDICES);
  });

  it('safely handles invalid characters without throwing', () => {
    const decoded = decodeUiHash('!!$$%%');
    expect(decoded).toEqual(DEFAULT_UI_INDICES);
  });

  it('correctly roundtrips custom craftingMask in extended UI hashes', () => {
    const customWithCrafting: UiConfigIndices = {
      themeIndex: 2,
      fontIndex: 1,
      navbarIndex: 0,
      heroIndex: 0,
      servicesIndex: 0,
      footerIndex: 0,
      buttonIndex: 1,
      radiusIndex: 2,
      catalogIndex: 0,
      craftingMask: 34, // custom crafting selection
    };

    const hash = encodeUiHash(customWithCrafting);
    expect(hash).toHaveLength(7);

    const decoded = decodeUiHash(hash);
    expect(decoded).toEqual(customWithCrafting);
  });

  it('correctly roundtrips catalogIndex in extended UI hashes and produces distinct hashes', () => {
    const baseInput: UiConfigIndices = {
      themeIndex: 1,
      fontIndex: 0,
      navbarIndex: 0,
      heroIndex: 0,
      servicesIndex: 0,
      footerIndex: 0,
      buttonIndex: 0,
      radiusIndex: 0,
      catalogIndex: 0,
    };

    const hash0 = encodeUiHash(baseInput);
    expect(hash0).toHaveLength(6);
    expect(decodeUiHash(hash0).catalogIndex ?? 0).toBe(0);

    const inputCatalog1: UiConfigIndices = {
      ...baseInput,
      catalogIndex: 1,
    };

    const hash1 = encodeUiHash(inputCatalog1);
    expect(hash1).toHaveLength(7);
    expect(hash1).not.toBe(hash0);

    const decoded1 = decodeUiHash(hash1);
    expect(decoded1.catalogIndex).toBe(1);
    expect(decoded1.themeIndex).toBe(1);

    const inputCatalogWithCrafting: UiConfigIndices = {
      ...baseInput,
      catalogIndex: 2,
      craftingMask: 42,
    };

    const hash2 = encodeUiHash(inputCatalogWithCrafting);
    expect(hash2).toHaveLength(7);
    const decoded2 = decodeUiHash(hash2);
    expect(decoded2.catalogIndex).toBe(2);
    expect(decoded2.craftingMask).toBe(42);
  });
});
