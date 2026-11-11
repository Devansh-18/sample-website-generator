/**
 * Theme Registry Contract
 * Design tokens and CSS variable mappings.
 * Strictly 1st version: Heritage Olive & Saffron extracted from mrspringmrsfresh.com.
 */

export interface ThemeTokens {
  id: string;
  name: string;
  cssVariables: {
    '--primary': string;
    '--primary-foreground': string;
    '--secondary': string;
    '--secondary-foreground': string;
    '--background': string;
    '--card-bg': string;
    '--card-text'?: string;
    '--card-muted'?: string;
    '--text': string;
    '--muted': string;
    '--accent': string;
    '--border': string;
    '--surface-contrast': string;
    '--surface-contrast-text': string;
  };
}

export const themeRegistry: Record<number, ThemeTokens> = {
  0: {
    id: 'heritage-olive',
    name: 'Heritage Olive & Saffron',
    cssVariables: {
      '--primary': '#294124',
      '--primary-foreground': '#ffffff',
      '--secondary': '#f0e9da',
      '--secondary-foreground': '#294124',
      '--background': '#f0e9da',
      '--card-bg': '#ffffff',
      '--card-text': '#294124',
      '--card-muted': '#5a6b57',
      '--text': '#294124',
      '--muted': '#5a6b57',
      '--accent': '#faa61c',
      '--border': '#e2d9c8',
      '--surface-contrast': '#294124',
      '--surface-contrast-text': '#f0e9da',
    },
  },
};

export function getThemeByIndex(index: number): ThemeTokens {
  return themeRegistry[index] || themeRegistry[0];
}
