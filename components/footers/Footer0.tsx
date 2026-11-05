'use client';

import React from 'react';
import Link from 'next/link';
import { BusinessContact } from '@/lib/contracts/business.contract';

export interface FooterProps {
  businessName: string;
  tagline?: string;
  category?: string;
  contact?: BusinessContact;
  uiHash: string;
  businessSlug: string;
  headingClass?: string;
  colorMode?: 'contrast' | 'surface' | 'primary';
}

export type FooterComponent = React.ComponentType<FooterProps>;

function formatDayLabel(day: string): string {
  return day
    .replace(/Monday\s*-\s*Friday/gi, 'Mon – Fri')
    .replace(/Monday\s*to\s*Friday/gi, 'Mon – Fri')
    .replace(/Monday/gi, 'Mon')
    .replace(/Tuesday/gi, 'Tue')
    .replace(/Wednesday/gi, 'Wed')
    .replace(/Thursday/gi, 'Thu')
    .replace(/Friday/gi, 'Fri')
    .replace(/Saturday/gi, 'Sat')
    .replace(/Sunday/gi, 'Sun');
}

/**
 * 4-Column Heritage Footer (Preset 0)
 * Deep olive base (#294124) with rice paper text (#F0E9DA) and saffron accents.
 * Strict zero-fallback policy: optional fields (tagline, category, hours, phone, address)
 * are cleanly omitted if not present in the database.
 */
export function FooterFourColumn({
  businessName,
  tagline,
  category,
  contact,
  uiHash,
  businessSlug,
  headingClass = '',
  colorMode = 'contrast',
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  const colorModeStyles = {
    contrast: 'bg-(--surface-contrast) text-(--surface-contrast-text)',
    surface: 'bg-(--card-bg) text-(--text) border-t border-(--border)',
    primary: 'bg-(--primary) text-(--primary-foreground)',
  }[colorMode];

  const mutedTextStyles = {
    contrast: 'text-(--surface-contrast-text)/75',
    surface: 'text-(--muted)',
    primary: 'text-(--primary-foreground)/80',
  }[colorMode];

  const dividerStyles = {
    contrast: 'border-white/10',
    surface: 'border-(--border)',
    primary: 'border-white/15',
  }[colorMode];

  const hasHours = contact?.hours && contact.hours.length > 0;
  const hasCoordinates = contact?.email || contact?.phone || contact?.address?.city;

  return (
    <footer className={`${colorModeStyles} transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b ${dividerStyles}`}>
          {/* Column 1: Brand & Narrative Tagline */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center space-x-3.5">
              <div
                style={{ borderRadius: 'calc(var(--radius) * 0.75)' }}
                className="h-11 w-11 bg-(--accent) text-(--surface-contrast) flex items-center justify-center font-bold text-lg shadow-xs"
              >
                {businessName.charAt(0).toUpperCase()}
              </div>
              <span className={`text-2xl font-bold tracking-tight ${headingClass}`}>
                {businessName}
              </span>
            </div>

            {tagline && (
              <p className={`text-sm ${mutedTextStyles} max-w-sm leading-relaxed`}>
                {tagline}
              </p>
            )}

            {category && (
              <div className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 border border-white/15 text-(--accent)">
                {category}
              </div>
            )}
          </div>

          {/* Column 2: Navigation Links */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-(--accent)">Navigation</h4>
            <ul className={`space-y-2.5 text-sm ${mutedTextStyles}`}>
              <li>
                <Link
                  href={`/${uiHash}/${businessSlug}`}
                  className="hover:text-(--accent) transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href={`/${uiHash}/${businessSlug}/about`}
                  className="hover:text-(--accent) transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href={`/${uiHash}/${businessSlug}/contact`}
                  className="hover:text-(--accent) transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Hours Summary (Tight tabular layout without disconnected gap) */}
          {hasHours && (
            <div className="lg:col-span-3 space-y-3.5">
              <h4 className="text-xs font-bold uppercase tracking-widest text-(--accent)">Hours</h4>
              <div className={`space-y-2 text-xs ${mutedTextStyles}`}>
                {contact?.hours?.slice(0, 4).map((h, i) => (
                  <div key={i} className="flex items-center space-x-3 sm:space-x-4">
                    <span className="w-20 sm:w-22 font-medium shrink-0 opacity-80">
                      {formatDayLabel(h.day)}
                    </span>
                    <span className="whitespace-nowrap font-medium">
                      {h.isClosed ? 'Closed' : `${h.open} – ${h.close}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Column 4: Contact Coordinates (Omitted if no coordinates) */}
          {hasCoordinates && (
            <div className={`${hasHours ? 'lg:col-span-3' : 'lg:col-span-6'} space-y-3.5`}>
              <h4 className="text-xs font-bold uppercase tracking-widest text-(--accent)">Contact</h4>
              <div className={`space-y-2 text-sm ${mutedTextStyles}`}>
                {contact?.email && (
                  <p>
                    <a href={`mailto:${contact.email}`} className="hover:text-(--accent) transition-colors">
                      {contact.email}
                    </a>
                  </p>
                )}
                {contact?.phone && (
                  <p>
                    <a href={`tel:${contact.phone}`} className="hover:text-(--accent) transition-colors">
                      {contact.phone}
                    </a>
                  </p>
                )}
                {contact?.address?.city && (
                  <p className="text-xs">
                    {contact.address.street ? `${contact.address.street}, ` : ''}
                    {contact.address.city}, {contact.address.state}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Bar */}
        <div
          className={`pt-8 flex flex-col sm:flex-row items-center justify-between text-xs ${mutedTextStyles} space-y-4 sm:space-y-0`}
        >
          <p>© {currentYear} {businessName}. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <span className="text-[11px] opacity-75">Configurable Decoupled Preview Engine</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
