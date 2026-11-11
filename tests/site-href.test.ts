import { describe, it, expect } from 'vitest';
import {
  extractBusinessBasePath,
  isExternalHref,
  resolveBusinessHref,
} from '../lib/utils';
import { HomeContentSchema } from '../lib/contracts/home.contract';

describe('Dynamic Business CTA Href Resolution', () => {
  const basePath = '/1vWnGv/sample-business-1';

  it('extracts business base path cleanly from route params', () => {
    expect(extractBusinessBasePath({ uiHash: '1vWnGv', businessSlug: 'sample-business-1' })).toBe(
      '/1vWnGv/sample-business-1'
    );
    expect(
      extractBusinessBasePath({ uiHash: ['1vWnGv'], businessSlug: ['khushi-fragrances'] })
    ).toBe('/1vWnGv/khushi-fragrances');
    expect(extractBusinessBasePath({})).toBeNull();
    expect(extractBusinessBasePath(undefined)).toBeNull();
  });

  it('prepends current uiHash and businessSlug to generated site page shorthands', () => {
    expect(resolveBusinessHref('/contact', basePath)).toBe('/1vWnGv/sample-business-1/contact');
    expect(resolveBusinessHref('/about', basePath)).toBe('/1vWnGv/sample-business-1/about');
    expect(resolveBusinessHref('/catalog', basePath)).toBe('/1vWnGv/sample-business-1/catalog');
    expect(resolveBusinessHref('/', basePath)).toBe('/1vWnGv/sample-business-1');
    expect(resolveBusinessHref('/home', basePath)).toBe('/1vWnGv/sample-business-1');
  });

  it('normalizes trailing slashes, casing, and preserves query/hash suffixes on site shorthands', () => {
    expect(resolveBusinessHref('/contact/', basePath)).toBe('/1vWnGv/sample-business-1/contact');
    expect(resolveBusinessHref('/Contact?source=hero', basePath)).toBe(
      '/1vWnGv/sample-business-1/contact?source=hero'
    );
    expect(resolveBusinessHref('/about#team', basePath)).toBe(
      '/1vWnGv/sample-business-1/about#team'
    );
    expect(resolveBusinessHref('/catalog#featured', basePath)).toBe(
      '/1vWnGv/sample-business-1/catalog#featured'
    );
  });

  it('does not prepend current URL to external links, anchors, protocols, or other explicit routes', () => {
    expect(resolveBusinessHref('#features', basePath)).toBe('#features');
    expect(resolveBusinessHref('https://calendly.com/studio', basePath)).toBe(
      'https://calendly.com/studio'
    );
    expect(resolveBusinessHref('http://example.com/offer', basePath)).toBe(
      'http://example.com/offer'
    );
    expect(resolveBusinessHref('www.example.com', basePath)).toBe('https://www.example.com');
    expect(resolveBusinessHref('mailto:hello@studio.com', basePath)).toBe('mailto:hello@studio.com');
    expect(resolveBusinessHref('tel:+15125550199', basePath)).toBe('tel:+15125550199');
    expect(resolveBusinessHref('/admin/businesses', basePath)).toBe('/admin/businesses');
    expect(resolveBusinessHref('/00000/other-business/contact', basePath)).toBe(
      '/00000/other-business/contact'
    );
    expect(resolveBusinessHref('/custom-landing-page', basePath)).toBe('/custom-landing-page');
  });

  it('is idempotent when href is already resolved and handles missing basePath gracefully', () => {
    const alreadyResolved = '/1vWnGv/sample-business-1/contact';
    expect(resolveBusinessHref(alreadyResolved, basePath)).toBe(alreadyResolved);
    expect(resolveBusinessHref('/contact', null)).toBe('/contact');
    expect(resolveBusinessHref('', basePath)).toBe('/1vWnGv/sample-business-1');
  });

  it('identifies external, protocol, and hash links vs internal App Router paths', () => {
    expect(isExternalHref('https://calendly.com/studio')).toBe(true);
    expect(isExternalHref('http://example.com')).toBe(true);
    expect(isExternalHref('mailto:test@example.com')).toBe(true);
    expect(isExternalHref('tel:+15551234')).toBe(true);
    expect(isExternalHref('#features')).toBe(true);
    expect(isExternalHref('/1vWnGv/sample-business-1/contact')).toBe(false);
    expect(isExternalHref('/admin')).toBe(false);
  });

  it('validates shorthand, anchor, and external CTA links against HomeContentSchema', () => {
    const parsed = HomeContentSchema.parse({
      hero: {
        headline: 'Crafted Fragrance House',
        subheadline: 'Artisanal scents made in small batches.',
        primaryCta: { label: 'Explore', href: '#features' },
        secondaryCta: { label: 'Visit Contact', href: '/contact' },
      },
      features: {
        sectionTitle: 'Offerings',
        items: [{ title: 'Signature Extrait', description: 'Rich botanical oils.' }],
      },
      spotlight: {
        title: 'Heritage Atelier',
        description: 'Learn about our process.',
        highlights: [],
        cta: { label: 'Our Story', href: '/about' },
      },
      ctaBanner: {
        headline: 'Book a Private Session',
        subheadline: 'Reserve directly on our external calendar.',
        primaryCta: { label: 'Schedule', href: 'https://calendly.com/atelier/visit' },
      },
    });

    expect(parsed.hero.secondaryCta?.href).toBe('/contact');
    expect(parsed.spotlight?.cta?.href).toBe('/about');
    expect(parsed.ctaBanner?.primaryCta.href).toBe('https://calendly.com/atelier/visit');
  });
});

