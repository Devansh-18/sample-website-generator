export * from './navbars';
export * from './heroes';
export * from './cards';
export * from './footers';
export * from './buttons';
export * from './animations';

export interface RadiusPreset {
  id: string;
  name: string;
  value: string;
}

export const radiusRegistry: Record<number, RadiusPreset> = {
  0: { id: 'r0', name: 'Soft Heritage (16px)', value: '1rem' },
};

export function getRadiusByIndex(index: number): RadiusPreset {
  return radiusRegistry[index] || radiusRegistry[0];
}
