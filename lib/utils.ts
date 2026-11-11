import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

const BUSINESS_SUBPAGE_ROUTES = new Set(['/', '/home', '/about', '/catalog', '/contact']);
const EXTERNAL_OR_SCHEME_PATTERN = /^([a-z][a-z\d+\-.]*:|\/\/)/i;

/**
 * Extracts `/{uiHash}/{businessSlug}` from Next.js route params when inside a generated site page.
 */
export function extractBusinessBasePath(
  params?: { uiHash?: string | string[]; businessSlug?: string | string[] } | null
): string | null {
  if (!params) return null;
  const uiHash = Array.isArray(params.uiHash) ? params.uiHash[0] : params.uiHash;
  const businessSlug = Array.isArray(params.businessSlug)
    ? params.businessSlug[0]
    : params.businessSlug;

  if (!uiHash || !businessSlug) return null;
  return `/${uiHash}/${businessSlug}`;
}

/**
 * Resolves a CTA link fetched from the database against the active business site base path (`/{uiHash}/{businessSlug}`).
 * - Generated page shorthands (`/`, `/home`, `/about`, `/catalog`, `/contact`, with optional query/hash)
 *   automatically resolve under the current `basePath`.
 * - External URLs, protocol links, in-page `#` anchors, and arbitrary custom paths redirect to the exact URL provided.
 */
export function resolveBusinessHref(rawHref: string, basePath?: string | null): string {
  const trimmed = rawHref.trim();
  if (!trimmed) {
    return basePath ? basePath.replace(/\/+$/, '') : '/';
  }

  if (trimmed.startsWith('#')) {
    return trimmed;
  }

  if (/^www\./i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  if (EXTERNAL_OR_SCHEME_PATTERN.test(trimmed)) {
    return trimmed;
  }

  const cleanBase = basePath ? `/${basePath.replace(/^\/+|\/+$/g, '')}` : '';
  if (!cleanBase || cleanBase === '/') {
    return trimmed;
  }

  if (!trimmed.startsWith('/')) {
    return trimmed;
  }

  const suffixIdx = trimmed.search(/[?#]/);
  const pathnamePart = suffixIdx === -1 ? trimmed : trimmed.slice(0, suffixIdx);
  const suffix = suffixIdx === -1 ? '' : trimmed.slice(suffixIdx);
  const normalizedPath =
    pathnamePart.length > 1 ? pathnamePart.replace(/\/+$/, '').toLowerCase() : pathnamePart;

  if (!BUSINESS_SUBPAGE_ROUTES.has(normalizedPath)) {
    return trimmed;
  }

  if (normalizedPath === '/' || normalizedPath === '/home') {
    return `${cleanBase}${suffix}`;
  }

  return `${cleanBase}${normalizedPath}${suffix}`;
}

/**
 * Returns true when an href points to an external URL, non-page scheme (`mailto:`, `tel:`), or `#anchor`.
 */
export function isExternalHref(href: string): boolean {
  const trimmed = href.trim();
  return trimmed.startsWith('#') || EXTERNAL_OR_SCHEME_PATTERN.test(trimmed);
}

