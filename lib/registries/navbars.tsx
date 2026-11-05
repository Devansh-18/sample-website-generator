import React from 'react';
import { FloatingGlassNavbar, NavbarProps, NavbarComponent } from '@/components/navbars/Navbar0';

export type { NavbarProps, NavbarComponent };
export { FloatingGlassNavbar };

export interface NavbarPreset {
  id: string;
  name: string;
  component: NavbarComponent;
}

export const navbarRegistry: Record<number, NavbarPreset> = {
  0: {
    id: 'nav0',
    name: 'Floating Glass (Editorial Monogram)',
    component: FloatingGlassNavbar,
  },
};

export function getNavbarByIndex(index: number): NavbarComponent {
  const preset = navbarRegistry[index] || navbarRegistry[0];
  return preset.component;
}

export function getNavbarPresetByIndex(index: number): NavbarPreset {
  return navbarRegistry[index] || navbarRegistry[0];
}
