import { describe, it, expect } from 'vitest';
import {
  CreateBusinessInputSchema,
  BusinessOutputSchema,
} from '../lib/contracts/business.contract';
import {
  HomePageDataSchema,
  AboutPageDataSchema,
  CatalogPageDataSchema,
  ContactPageDataSchema,
} from '../lib/contracts/page-views.contract';
import { BusinessCatalogSchema } from '../lib/contracts/catalog.contract';
import { HomeContentSchema } from '../lib/contracts/home.contract';
import { AboutContentSchema } from '../lib/contracts/about.contract';
import { ContactInfoSchema } from '../lib/contracts/contact.contract';
import { MediaSignRequestSchema, MAX_MEDIA_SIZE_BYTES } from '../lib/contracts/media.contract';
import { LoginInputSchema, CreateAdminInputSchema } from '../lib/contracts/auth.contract';

describe('Shared Contracts Validation', () => {
  describe('Business & Contact Contracts', () => {
    it('accepts valid business input with identity and contact info', () => {
      const valid = {
        name: 'Apex Dentistry',
        slug: 'apex-dentistry',
        tagline: 'Premier dental care',
        contact: {
          email: 'info@apexdentistry.com',
          phone: '+1 555-0199',
          address: { city: 'Austin', state: 'TX' },
        },
      };
      const parsed = CreateBusinessInputSchema.parse(valid);
      expect(parsed.name).toBe('Apex Dentistry');
      expect(parsed.slug).toBe('apex-dentistry');
      expect(parsed.contact?.email).toBe('info@apexdentistry.com');
    });

    it('rejects uppercase or invalid slug characters', () => {
      expect(() =>
        CreateBusinessInputSchema.parse({ name: 'Apex', slug: 'Apex Dentistry!' })
      ).toThrow();
    });

    it('rejects short names', () => {
      expect(() =>
        CreateBusinessInputSchema.parse({ name: 'A', slug: 'valid-slug' })
      ).toThrow();
    });

    it('validates contact address and operating hours strictly', () => {
      const contact = {
        email: 'clinic@apex.com',
        hours: [
          { day: 'Monday', open: '9:00 AM', close: '5:00 PM', isClosed: false },
          { day: 'Sunday', open: 'Closed', close: 'Closed', isClosed: true },
        ],
      };
      const parsed = ContactInfoSchema.parse(contact);
      expect(parsed.hours).toHaveLength(2);
      expect(parsed.hours?.[1].isClosed).toBe(true);
    });
  });

  describe('Catalog Contract', () => {
    it('validates strictly structured catalog and rejects invalid catalog items', () => {
      const valid = {
        categories: [{ id: 'cat-1', name: 'Services' }],
        items: [{ id: 'item-1', name: 'Design', price: '$500', categoryIds: ['cat-1'] }],
      };
      const parsed = BusinessCatalogSchema.parse(valid);
      expect(parsed.categories).toHaveLength(1);
      expect(parsed.items[0].price).toBe('$500');

      // Rejects catalog item without price
      expect(() =>
        BusinessCatalogSchema.parse({
          categories: [{ id: 'cat-1', name: 'Services' }],
          items: [{ id: 'item-1', name: 'Design', price: '' }],
        })
      ).toThrow();
    });
  });

  describe('Home & About Page Content Contracts', () => {
    it('strictly isolates central card contracts (testimonials, features, process steps)', () => {
      const validHome = {
        hero: {
          headline: 'Headline',
          subheadline: 'Subheadline',
          primaryCta: { label: 'Explore', href: '/explore' },
        },
        features: {
          sectionTitle: 'Features',
          items: [{ title: 'Feat 1', description: 'Desc 1' }],
        },
        testimonials: {
          sectionTitle: 'Testimonials',
          items: [
            {
              authorName: 'Jane Doe',
              roleOrCompany: 'CEO',
              rating: 5,
              quote: 'Outstanding work.',
            },
          ],
        },
      };
      const parsed = HomeContentSchema.parse(validHome);
      expect(parsed.testimonials?.items[0].rating).toBe(5);

      // Rejects testimonial with invalid rating (e.g. > 5)
      expect(() =>
        HomeContentSchema.parse({
          ...validHome,
          testimonials: {
            sectionTitle: 'Testimonials',
            items: [
              {
                authorName: 'Jane Doe',
                roleOrCompany: 'CEO',
                rating: 6, // invalid
                quote: 'Outstanding work.',
              },
            ],
          },
        })
      ).toThrow();
    });

    it('strictly validates About content pillars and team members', () => {
      const validAbout = {
        hero: {
          headline: 'Our Story',
          missionStatement: 'Crafting quality spaces.',
        },
        values: {
          sectionTitle: 'Our Values',
          pillars: [{ title: 'Integrity', description: 'Highest standards' }],
        },
        team: {
          members: [{ name: 'Alex', role: 'Architect', bio: 'Experienced architect' }],
        },
      };
      const parsed = AboutContentSchema.parse(validAbout);
      expect(parsed.values?.pillars).toHaveLength(1);
      expect(parsed.team?.members[0].name).toBe('Alex');
    });
  });

  describe('Concrete Page Data View Contracts', () => {
    const mockBusiness = {
      id: '507f191e810c19729de860ea',
      name: 'Studio Prime',
      slug: 'studio-prime',
      tagline: 'Timeless design',
      category: 'Architecture',
      contact: { email: 'hello@prime.com' },
      createdBy: '507f191e810c19729de86001',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    it('validates HomePageData concrete contract', () => {
      const homeData = {
        business: mockBusiness,
        home: {
          hero: {
            headline: 'Design Future',
            subheadline: 'Spaces that inspire',
            primaryCta: { label: 'Explore', href: '#features' },
          },
          features: {
            sectionTitle: 'Our Disciplines',
            items: [{ title: 'Masterplanning', description: 'Comprehensive planning' }],
          },
        },
      };
      const parsed = HomePageDataSchema.parse(homeData);
      expect(parsed.business.name).toBe('Studio Prime');
      expect(parsed.home.hero.headline).toBe('Design Future');
    });

    it('validates AboutPageData concrete contract', () => {
      const aboutData = {
        business: mockBusiness,
        about: {
          hero: {
            headline: 'Heritage',
            missionStatement: 'Building for eternity',
          },
        },
      };
      const parsed = AboutPageDataSchema.parse(aboutData);
      expect(parsed.about.hero.headline).toBe('Heritage');
    });

    it('validates CatalogPageData concrete contract', () => {
      const catalogData = {
        business: mockBusiness,
        catalog: {
          categories: [{ id: 'cat-1', name: 'Services' }],
          items: [{ id: 'item-1', name: 'Consultation', price: '$250', categoryIds: ['cat-1'] }],
        },
      };
      const parsed = CatalogPageDataSchema.parse(catalogData);
      expect(parsed.catalog.items).toHaveLength(1);
    });

    it('validates ContactPageData concrete contract', () => {
      const contactData = {
        business: mockBusiness,
      };
      const parsed = ContactPageDataSchema.parse(contactData);
      expect(parsed.business.contact.email).toBe('hello@prime.com');
    });
  });

  describe('Media Contract', () => {
    it('accepts valid image upload signing requests', () => {
      const valid = {
        folder: 'businesses',
        filename: 'logo.png',
        fileType: 'image/png' as const,
        fileSize: 1024 * 500, // 500 KB
      };
      const parsed = MediaSignRequestSchema.parse(valid);
      expect(parsed.fileType).toBe('image/png');
    });

    it('rejects video MIME types strictly', () => {
      const video = {
        folder: 'businesses',
        filename: 'intro.mp4',
        fileType: 'video/mp4',
        fileSize: 1024 * 1024,
      };
      expect(() => MediaSignRequestSchema.parse(video)).toThrow();
    });

    it('rejects files larger than 5MB', () => {
      const oversized = {
        folder: 'businesses',
        filename: 'huge.jpg',
        fileType: 'image/jpeg' as const,
        fileSize: MAX_MEDIA_SIZE_BYTES + 1,
      };
      expect(() => MediaSignRequestSchema.parse(oversized)).toThrow();
    });
  });

  describe('Auth Contract', () => {
    it('validates correct login credentials', () => {
      const valid = { email: 'Admin@EXAMPLE.com ', password: 'secretPassword' };
      const parsed = LoginInputSchema.parse(valid);
      expect(parsed.email).toBe('admin@example.com');
    });

    it('rejects malformed email', () => {
      expect(() => LoginInputSchema.parse({ email: 'notanemail', password: 'pass' })).toThrow();
    });

    it('rejects passwords shorter than 8 chars for new admin creation', () => {
      expect(() =>
        CreateAdminInputSchema.parse({
          email: 'admin@test.com',
          name: 'Admin',
          password: 'short',
        })
      ).toThrow();
    });
  });
});
