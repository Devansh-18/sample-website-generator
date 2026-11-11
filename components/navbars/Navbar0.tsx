'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavbarContainer } from '@/components/preview/NavbarContainer';
import { ButtonComponent, HeritagePillButton } from '@/components/buttons/Button0';
import { resolveBusinessHref } from '@/lib/utils';

export interface NavbarProps {
  businessName: string;
  businessSlug: string;
  uiHash: string;
  headingClass?: string;
  colorMode?: 'transparent-glass' | 'solid-primary' | 'solid-surface' | 'contrast';
  primaryCta?: {
    label: string;
    href: string;
  };
  ButtonComponent?: ButtonComponent;
}

export type NavbarComponent = React.ComponentType<NavbarProps>;

export function FloatingGlassNavbar({
  businessName,
  businessSlug,
  uiHash,
  headingClass = '',
  colorMode = 'transparent-glass',
  primaryCta,
  ButtonComponent = HeritagePillButton,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const ctaLabel = primaryCta?.label || 'Get in Touch';
  const ctaHref = primaryCta?.href
    ? resolveBusinessHref(primaryCta.href, `/${uiHash}/${businessSlug}`)
    : `/${uiHash}/${businessSlug}/contact`;

  const colorModeClasses = {
    'transparent-glass': '',
    'solid-primary': '!bg-(--primary) !text-(--primary-foreground) !border-b-0 shadow-sm',
    'solid-surface': '!bg-(--card-bg) !text-(--text) !border-b !border-(--border) shadow-xs',
    contrast: '!bg-(--surface-contrast) !text-(--surface-contrast-text) !border-b !border-white/10 shadow-md',
  }[colorMode];

  const navLinks = [
    { label: 'Home', href: `/${uiHash}/${businessSlug}` },
    { label: 'About', href: `/${uiHash}/${businessSlug}/about` },
    { label: 'Our Catalog', href: `/${uiHash}/${businessSlug}/catalog` },
    { label: 'Contact', href: `/${uiHash}/${businessSlug}/contact` },
  ];

  return (
    <>
      <NavbarContainer className={colorModeClasses}>
        {/* Brand Monogram & Name */}
        <Link
          href={`/${uiHash}/${businessSlug}`}
          className="flex items-center space-x-3 group"
          aria-label={businessName}
        >
          <div
            style={{ borderRadius: 'calc(var(--radius) * 0.75)' }}
            className="h-10 w-10 sm:h-11 sm:w-11 bg-(--primary) text-(--primary-foreground) flex items-center justify-center font-bold text-base sm:text-lg shadow-xs transition-transform duration-200 group-hover:scale-105 shrink-0"
          >
            {businessName.charAt(0).toUpperCase()}
          </div>
          <span className={`text-lg sm:text-xl font-bold tracking-tight text-(--text) leading-none group-hover:text-(--accent) transition-colors truncate max-w-[200px] sm:max-w-none ${headingClass}`}>
            {businessName}
          </span>
        </Link>

        {/* Center Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center space-x-8 text-sm font-semibold tracking-wide">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1 text-sm font-semibold tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'text-(--accent) font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-(--accent) after:rounded-full'
                    : 'text-(--muted) hover:text-(--accent)'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action CTA Pill (Desktop) */}
        <div className="hidden md:flex items-center space-x-3">
          <ButtonComponent variant="navbar" href={ctaHref}>
            {ctaLabel}
          </ButtonComponent>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-(--text) hover:bg-(--secondary) transition-colors focus:outline-none"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </NavbarContainer>

      {/* Mobile Slide-Out Drawer / Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Menu Panel */}
          <div className="relative ml-auto w-4/5 max-w-sm h-full bg-(--background) shadow-2xl border-l border-(--border) p-6 flex flex-col justify-between z-10 animate-in slide-in-from-right duration-300">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-6 border-b border-(--border)">
                <div className="flex items-center space-x-3">
                  <div
                    style={{ borderRadius: 'calc(var(--radius) * 0.75)' }}
                    className="h-9 w-9 bg-(--primary) text-(--primary-foreground) flex items-center justify-center font-bold text-sm"
                  >
                    {businessName.charAt(0).toUpperCase()}
                  </div>
                  <span className={`text-base font-bold text-(--text) truncate ${headingClass}`}>
                    {businessName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-(--muted) hover:text-(--text) hover:bg-(--secondary)"
                  aria-label="Close menu"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="flex flex-col space-y-3 py-6">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-base font-semibold py-2.5 px-3.5 rounded-lg transition-all duration-200 ${
                        isActive
                          ? 'bg-(--accent)/15 text-(--accent) font-bold'
                          : 'text-(--text) hover:text-(--accent) hover:bg-(--secondary)/60'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Drawer Bottom CTA */}
            <div className="pt-6 border-t border-(--border)">
              <div onClick={() => setMobileMenuOpen(false)} className="w-full">
                <ButtonComponent variant="navbar" href={ctaHref} className="w-full text-center">
                  {ctaLabel}
                </ButtonComponent>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
