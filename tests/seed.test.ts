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
import { ContactInfoSchema } from '../lib/contracts/contact.contract';
import { HomeContentSchema } from '../lib/contracts/home.contract';
import { AboutContentSchema } from '../lib/contracts/about.contract';
import { BusinessCatalogSchema } from '../lib/contracts/catalog.contract';

describe('Seed Data Verification for Sample Business 1', () => {
  it('validates that decoupled domain schemas and page contracts match the Seed Data structure', () => {
    const sampleIdentity = {
      tagline: 'Crafting timeless spaces and iconic brand environments',
      category: 'Architecture & Design Studio',
      logoUrl: '',
    };

    const sampleContact = {
      email: 'studio@samplebusiness1.com',
      phone: '+1 (512) 890-2345',
      whatsapp: '+15128902345',
      address: {
        street: '450 Congress Avenue, Suite 1200',
        city: 'Austin',
        state: 'TX',
        zip: '78701',
        country: 'United States',
      },
      hours: [
        { day: 'Monday - Friday', open: '9:00 AM', close: '6:00 PM', isClosed: false },
        { day: 'Saturday', open: '10:00 AM', close: '2:00 PM', isClosed: false },
        { day: 'Sunday', open: 'Closed', close: 'Closed', isClosed: true },
      ],
      socials: [
        { platform: 'LinkedIn', url: 'https://linkedin.com' },
        { platform: 'Instagram', url: 'https://instagram.com' },
        { platform: 'Twitter', url: 'https://twitter.com' },
      ],
    };

    const sampleHome = {
      hero: {
        badgeText: '2026 Architectural Excellence Honoree',
        headline: 'Designing Spaces That Inspire Human Potential',
        subheadline:
          'We partner with visionary founders and organizations to create award-winning architecture, sustainable interiors, and high-performance environments.',
        primaryCta: {
          label: 'Explore Selected Works',
          href: '#features',
        },
        secondaryCta: {
          label: 'Book a Consultation',
          href: '/00000/sample-business-1/contact',
        },
      },
      socialProof: {
        headline: 'Trusted by industry leaders and visionary developers worldwide',
        metrics: [
          { metric: '140+', label: 'Completed Projects Worldwide' },
          { metric: '99.4%', label: 'Client Satisfaction Rate' },
          { metric: '$2.4B', label: 'Real Estate Asset Value Designed' },
          { metric: '18', label: 'Global Architecture Awards' },
        ],
      },
      features: {
        sectionTitle: 'Integrated Design Disciplines',
        sectionSubtitle:
          'From structural conception to sensory interior curation, our multidisciplinary methodology delivers turnkey architectural excellence.',
        items: [
          {
            title: 'Architectural Masterplanning',
            tag: 'Architecture',
            description:
              'Comprehensive site analysis, volumetric spatial planning, and contextual structural engineering built to endure for generations.',
            iconName: 'Building2',
          },
          {
            title: 'Sustainable Interior Craft',
            tag: 'Interiors',
            description:
              'Bespoke material sourcing, acoustic optimization, and energy-neutral lighting architectures tailored to daily human flow.',
            iconName: 'Sparkles',
          },
          {
            title: 'Digital Spatial Modeling',
            tag: 'Innovation',
            description:
              'Immersive photorealistic simulations and BIM integration ensuring flawless precision from drafting table to construction site.',
            iconName: 'Layers',
          },
        ],
      },
      spotlight: {
        title: 'The Lumina Pavilion: Carbon-Neutral Mastery',
        description:
          'Recognized as the 2025 Sustainable Commercial Project of the Year, incorporating bio-adaptive timber and passive geothermal cooling.',
        highlights: [
          { label: 'Energy Reduction', value: '72%' },
          { label: 'Embodied Carbon', value: 'Net Zero' },
          { label: 'Natural Daylight', value: '94% Floor Coverage' },
        ],
        cta: {
          label: 'View Case Study',
          href: '/00000/sample-business-1/about',
        },
      },
      process: {
        sectionTitle: 'Our Collaborative Process',
        sectionSubtitle:
          'A four-phase operational framework designed for absolute clarity, predictable milestones, and zero budgetary surprises.',
        steps: [
          {
            stepNumber: 1,
            title: 'Discovery & Spatial Programming',
            description: 'We delve into your operational goals, brand aesthetic, and environmental site parameters.',
          },
          {
            stepNumber: 2,
            title: 'Concept & Schematic Modeling',
            description: 'Exploration of volumetric forms, daylight dynamics, and tactile material palettes in 3D.',
          },
          {
            stepNumber: 3,
            title: 'Detailed Technical Documentation',
            description: 'Precision engineering blueprints, municipal permitting, and contractor specification packages.',
          },
          {
            stepNumber: 4,
            title: 'Construction Oversight & Handover',
            description: 'On-site quality verification, artisan coordination, and turnkey project delivery.',
          },
        ],
      },
      testimonials: {
        sectionTitle: 'Client Testimonials',
        sectionSubtitle: 'Hear directly from the visionaries and enterprise leaders who inhabit our spaces every day.',
        items: [
          {
            authorName: 'Elena Rostova',
            roleOrCompany: 'Managing Director, Nexa Capital',
            rating: 5,
            quote:
              'Sample Business 1 transformed our global headquarters into an architectural triumph. The harmony between natural light and structural minimalism has redefined our team’s creative energy.',
          },
          {
            authorName: 'Marcus Vance',
            roleOrCompany: 'Founder, Vance Hospitality',
            rating: 5,
            quote:
              'Their meticulous attention to acoustics and natural materials made our flagship resort an international sensation. Unmatched professionalism from concept to grand opening.',
          },
          {
            authorName: 'David Sterling',
            roleOrCompany: 'Chief Operating Officer, Horizon Tech',
            rating: 5,
            quote:
              'On-time, within budget, and visually breathtaking. Working with Sample Business 1 was the most seamless capital project experience of my career.',
          },
        ],
      },
      ctaBanner: {
        headline: 'Ready to Bring Your Architectural Vision to Life?',
        subheadline: 'Schedule a private advisory consultation with our principal design directors.',
        primaryCta: {
          label: 'Schedule Consultation',
          href: '/00000/sample-business-1/contact',
        },
      },
    };

    const sampleAbout = {
      hero: {
        headline: 'Pioneering the Intersection of Structural Elegance and Human Well-Being',
        missionStatement:
          'Founded in 2018, Sample Business 1 was established on a radical principle: architecture should not merely house human activity—it must elevate it. We fuse progressive minimalism with bio-regional materiality to build spaces that stand as enduring cultural landmarks.',
      },
      values: {
        sectionTitle: 'Our Guiding Principles',
        pillars: [
          {
            title: 'Uncompromising Integrity',
            description: 'We honor authentic materials and honest structural expression without unnecessary ornamental veneer.',
            iconName: 'ShieldCheck',
          },
          {
            title: 'Ecological Stewardship',
            description: 'Every square meter is designed with lifecycle carbon metrics, passive climate adaptation, and circular materials.',
            iconName: 'Sparkles',
          },
          {
            title: 'Human-Centric Precision',
            description: 'Proportions, acoustic curves, and tactile interfaces calibrated to reduce cognitive fatigue and spark focus.',
            iconName: 'Award',
          },
        ],
      },
      impactStats: {
        stats: [
          { value: '140+', label: 'Built Projects', description: 'Across 14 countries' },
          { value: '100%', label: 'Renewable Energy Certified', description: 'All facilities meet LEED Platinum' },
          { value: '35+', label: 'Design Patents', description: 'Bespoke joinery & lighting systems' },
        ],
      },
      team: {
        sectionTitle: 'Leadership & Principals',
        sectionSubtitle: 'Decades of collective masterplanning, engineering, and sustainable design leadership.',
        members: [
          {
            name: 'Julian Hayes, AIA',
            role: 'Design Director & Co-Founder',
            bio: 'Master of Architecture from Harvard GSD with 18 years leading transformative civic and luxury residential projects.',
          },
          {
            name: 'Sarah Lin',
            role: 'Principal Interior Architect',
            bio: 'Pioneering sustainable materials specialist with former tenure at Foster + Partners London.',
          },
          {
            name: 'Alexander Thorne, PE',
            role: 'Head of Structural Innovation',
            bio: 'Specializes in mass-timber engineering, seismic resilience, and parametric computational design.',
          },
        ],
      },
    };

    const sampleCatalog = {
      categories: [
        { id: 'cat-arch', name: 'Architectural Design Services' },
        { id: 'cat-interior', name: 'Interior & Spatial Architecture' },
      ],
      items: [
        {
          id: 'item-res',
          name: 'Bespoke Residential Conception & Spatial Programming',
          price: '$18,500',
          categoryIds: ['cat-arch'],
        },
      ],
    };

    // 1. Validate isolated domain contracts
    const parsedContact = ContactInfoSchema.safeParse(sampleContact);
    expect(parsedContact.success).toBe(true);

    const parsedHome = HomeContentSchema.safeParse(sampleHome);
    expect(parsedHome.success).toBe(true);
    if (parsedHome.success) {
      expect(parsedHome.data.hero.headline).toBe('Designing Spaces That Inspire Human Potential');
      expect(parsedHome.data.features.items).toHaveLength(3);
    }

    const parsedAbout = AboutContentSchema.safeParse(sampleAbout);
    expect(parsedAbout.success).toBe(true);
    if (parsedAbout.success) {
      expect(parsedAbout.data.team?.members).toHaveLength(3);
    }

    const parsedCatalog = BusinessCatalogSchema.safeParse(sampleCatalog);
    expect(parsedCatalog.success).toBe(true);
    if (parsedCatalog.success) {
      expect(parsedCatalog.data.categories).toHaveLength(2);
      expect(parsedCatalog.data.items[0].price).toBe('$18,500');
    }

    // 2. Validate lean Business Input Schema
    const parsedBusinessInput = CreateBusinessInputSchema.safeParse({
      name: 'Sample Business 1',
      slug: 'sample-business-1',
      tagline: sampleIdentity.tagline,
      category: sampleIdentity.category,
      contact: sampleContact,
    });
    expect(parsedBusinessInput.success).toBe(true);

    // 3. Validate concrete Page Data View Contracts
    const mockOutput = {
      id: '507f191e810c19729de860ea',
      name: 'Sample Business 1',
      slug: 'sample-business-1',
      businessType: 'Architecture & Design Studio',
      tagline: sampleIdentity.tagline,
      category: sampleIdentity.category,
      contact: sampleContact,
      createdBy: '507f191e810c19729de86001',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const parsedHomePageData = HomePageDataSchema.safeParse({
      business: mockOutput,
      home: sampleHome,
    });
    expect(parsedHomePageData.success).toBe(true);

    const parsedAboutPageData = AboutPageDataSchema.safeParse({
      business: mockOutput,
      about: sampleAbout,
    });
    expect(parsedAboutPageData.success).toBe(true);

    const parsedCatalogPageData = CatalogPageDataSchema.safeParse({
      business: mockOutput,
      catalog: sampleCatalog,
    });
    expect(parsedCatalogPageData.success).toBe(true);

    const parsedContactPageData = ContactPageDataSchema.safeParse({
      business: mockOutput,
    });
    expect(parsedContactPageData.success).toBe(true);
  });
});
