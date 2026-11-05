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
});
