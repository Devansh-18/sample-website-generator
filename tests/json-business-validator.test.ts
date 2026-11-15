import { describe, it, expect } from 'vitest';
import { validateBusinessJson, cleanJsonString } from '../lib/utils/json-business-validator';

describe('JSON Business Validator', () => {
  it('strips markdown code blocks properly', () => {
    const markdownJson = '```json\n{\n  "name": "Acme"\n}\n```';
    expect(cleanJsonString(markdownJson)).toBe('{\n  "name": "Acme"\n}');
  });

  it('rejects empty input', () => {
    const res = validateBusinessJson('');
    expect(res.isValid).toBe(false);
    expect(res.syntaxError).toContain('cannot be empty');
  });

  it('catches invalid JSON syntax', () => {
    const res = validateBusinessJson('{ "name": "Acme", }');
    expect(res.isValid).toBe(false);
    expect(res.syntaxError).toContain('JSON Syntax Error');
  });

  it('collects errors across all four stages simultaneously when all are broken', () => {
    const malformedPayload = JSON.stringify({
      name: 'A', // Too short (min 2)
      slug: 'INVALID_SLUG_WITH_CAPS!',
      home: {
        // Missing hero and features
      },
      about: {
        // Missing hero
      },
      catalog: {
        items: [
          { id: 'item-1', name: 'Product', price: '' }, // empty price violates schema
        ],
      },
    });

    const res = validateBusinessJson(malformedPayload);
    expect(res.isValid).toBe(false);

    // Business errors caught
    expect(res.errors.business.length).toBeGreaterThan(0);
    expect(res.errors.business.some((e) => e.includes('name') || e.includes('slug'))).toBe(true);

    // Home errors caught
    expect(res.errors.home.length).toBeGreaterThan(0);
    expect(res.errors.home.some((e) => e.includes('hero') || e.includes('features'))).toBe(true);

    // About errors caught
    expect(res.errors.about.length).toBeGreaterThan(0);
    expect(res.errors.about.some((e) => e.includes('hero'))).toBe(true);

    // Catalog errors caught
    expect(res.errors.catalog.length).toBeGreaterThan(0);
    expect(res.errors.catalog.some((e) => e.includes('price'))).toBe(true);
  });

  it('accepts valid complete payload with both nested and flat business structure', () => {
    const validFullPayload = {
      business: {
        name: 'Apex Studio',
        slug: 'apex-studio',
        businessType: 'Architecture',
        tagline: 'Precision architecture',
        category: 'Design',
        contact: {
          email: 'contact@apex.com',
          phone: '+1 555-0100',
        },
      },
      home: {
        hero: {
          headline: 'Creating Iconic Spaces',
          subheadline: 'Award-winning architectural masterplanning and interior architecture.',
          primaryCta: { label: 'Explore Portfolio', href: '#features' },
        },
        features: {
          sectionTitle: 'Core Capabilities',
          items: [
            {
              title: 'Masterplanning',
              description: 'Urban and regional structural layouts built to endure.',
            },
          ],
        },
      },
      about: {
        hero: {
          headline: 'About Apex Studio',
          missionStatement: 'Designing environments that inspire human potential.',
        },
      },
      catalog: {
        categories: [{ id: 'cat-1', name: 'Services' }],
        items: [{ id: 'item-1', name: 'Consultation', price: '$250', categoryIds: ['cat-1'] }],
      },
    };

    const res = validateBusinessJson(JSON.stringify(validFullPayload));
    expect(res.isValid).toBe(true);
    expect(res.data?.business.name).toBe('Apex Studio');
    expect(res.data?.business.slug).toBe('apex-studio');
    expect(res.data?.home.hero.headline).toBe('Creating Iconic Spaces');
    expect(res.data?.about.hero.missionStatement).toContain('inspire human potential');
    expect(res.data?.catalog.items[0].name).toBe('Consultation');
  });

  it('auto-computes slug from name if slug is not provided in JSON', () => {
    const payloadWithoutSlug = {
      name: 'Modern Dental Care',
      home: {
        hero: {
          headline: 'Modern Smiles',
          subheadline: 'Gentle and advanced cosmetic dental procedures.',
          primaryCta: { label: 'Book Now', href: '/contact' },
        },
        features: {
          sectionTitle: 'Our Treatments',
          items: [{ title: 'Teeth Whitening', description: 'Advanced laser whitening.' }],
        },
      },
      about: {
        hero: {
          headline: 'About Our Clinic',
          missionStatement: 'Patient-first dentistry with modern technology.',
        },
      },
      catalog: {
        categories: [],
        items: [],
      },
    };

    const res = validateBusinessJson(JSON.stringify(payloadWithoutSlug));
    expect(res.isValid).toBe(true);
    expect(res.data?.business.slug).toBe('modern-dental-care');
  });

  it('strips empty image URLs so they are not saved to DB and allows Unsplash fallback', () => {
    const payloadWithEmptyImages = {
      name: 'Artisan Cafe',
      logoUrl: '',
      home: {
        hero: {
          headline: 'Artisan Roasts',
          subheadline: 'Crafted with care.',
          primaryCta: { label: 'Order', href: '/catalog' },
          mediaUrl: '',
        },
        features: {
          sectionTitle: 'Our Bakes',
          items: [{ title: 'Croissant', description: 'Buttery layers.', imageUrl: '   ' }],
        },
        spotlight: {
          title: 'The Roastery',
          description: 'Specialty coffee roasting.',
          mediaUrl: '',
        },
      },
      about: {
        hero: {
          headline: 'About Artisan Cafe',
          missionStatement: 'Bringing the community together.',
        },
      },
      catalog: {
        categories: [],
        items: [],
      },
    };

    const res = validateBusinessJson(JSON.stringify(payloadWithEmptyImages));
    expect(res.isValid).toBe(true);
    expect(res.data?.business.logoUrl).toBeUndefined();
    expect(res.data?.home.hero.mediaUrl).toBeUndefined();
    expect(res.data?.home.spotlight?.mediaUrl).toBeUndefined();
    expect(res.data?.home.features.items[0].imageUrl).toBeUndefined();
  });
});
