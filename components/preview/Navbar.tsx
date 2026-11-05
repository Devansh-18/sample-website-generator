import React from 'react';
import { FloatingGlassNavbar, NavbarProps } from '@/lib/registries/navbars';

export type { NavbarProps };

export function StandardNavbar(props: NavbarProps) {
  return <FloatingGlassNavbar {...props} />;
}
