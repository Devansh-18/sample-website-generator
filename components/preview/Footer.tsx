import React from 'react';
import { FooterFourColumn, FooterProps } from '@/lib/registries/footers';

export type { FooterProps };

export function StandardFooter(props: FooterProps) {
  return <FooterFourColumn {...props} />;
}
