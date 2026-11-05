import { Plus_Jakarta_Sans, Proza_Libre } from 'next/font/google';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const prozaLibre = Proza_Libre({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-proza',
  display: 'swap',
});

export interface FontPairing {
  id: string;
  name: string;
  headingClass: string;
  bodyClass: string;
  variables: string;
}

export const fontRegistry: Record<number, FontPairing> = {
  0: {
    id: 'proza-heritage',
    name: 'Proza Libre + Plus Jakarta Sans (Heritage Flared)',
    headingClass: `${prozaLibre.className} font-bold tracking-tight`,
    bodyClass: plusJakartaSans.className,
    variables: `${prozaLibre.variable} ${plusJakartaSans.variable}`,
  },
};

export function getFontByIndex(index: number): FontPairing {
  return fontRegistry[index] || fontRegistry[0];
}
