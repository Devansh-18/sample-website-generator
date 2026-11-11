import { connectToDatabase } from '@/lib/db/mongoose';
import { Business } from '@/models/Business';
import { HomeContentModel } from '@/models/HomeContent';
import { AboutContentModel } from '@/models/AboutContent';
import { CatalogModel } from '@/models/Catalog';
import { Inquiry } from '@/models/Inquiry';
import { User } from '@/models/User';
import { getEnv } from '@/lib/config/env';
import { AuthService } from '@/lib/services/auth.service';
import {
  ContactInfoSchema,
  HomeContentSchema,
  AboutContentSchema,
  BusinessCatalogSchema,
} from '@/lib/contracts/business.contract';

let isSeeding = false;

export async function ensureSampleBusinessSeed(): Promise<void> {
  if (isSeeding) {
    return;
  }
  isSeeding = true;

  try {
    await connectToDatabase();

    await AuthService.ensureSuperAdminProvisioned();

    const env = getEnv();
    const superAdmin = await User.findOne({ email: env.SUPER_ADMIN_EMAIL });
    if (!superAdmin) {
      return;
    }

    // Delete existing sample-business-1 and all its cascaded entities
    const existing = await Business.findOne({ slug: 'sample-business-1' });
    if (existing) {
      await Promise.all([
        Inquiry.deleteMany({ businessId: existing._id }),
        HomeContentModel.deleteMany({ businessId: existing._id }),
        AboutContentModel.deleteMany({ businessId: existing._id }),
        CatalogModel.deleteMany({ businessId: existing._id }),
        Business.deleteOne({ _id: existing._id }),
      ]);
    }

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
          href: '/contact',
        },
        mediaUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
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
            title: 'Sustainable Interior Architecture',
            tag: 'Interiors',
            description:
              'Bio-based material palettes, acoustic optimization, and dynamic daylighting strategies engineered for occupant vitality.',
            iconName: 'Layers',
          },
          {
            title: 'Parametric Envelope Engineering',
            tag: 'Engineering',
            description:
              'High-performance facade systems, computational thermal modeling, and net-positive carbon building envelopes.',
            iconName: 'Compass',
          },
        ],
      },
      spotlight: {
        title: 'The Solstice Pavilion: A Net-Zero Landmark',
        description:
          'Set into the rolling limestone hills of the Texas Hill Country, the Solstice Pavilion is an exploration of passive thermal design, locally quarried stone, and mass-timber structural frames.',
        highlights: [
          { label: 'Energy Offset', value: '100% Solar' },
          { label: 'Embodied Carbon', value: '-42% Net' },
          { label: 'Timeline', value: '14 Months' },
        ],
        cta: {
          label: 'View Case Study',
          href: '#features',
        },
        mediaUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      },
      process: {
        sectionTitle: 'Our Collaborative Delivery Methodology',
        sectionSubtitle:
          'A rigorous, transparent four-stage progression that ensures creative ambition aligns seamlessly with budget and timeline.',
        steps: [
          {
            stepNumber: 1,
            title: 'Discovery & Spatial Feasibility',
            description:
              'Immersion into brand culture, zoning requirements, contextual site dynamics, and financial modeling.',
          },
          {
            stepNumber: 2,
            title: 'Concept & Volumetric Studies',
            description:
              'Iterative physical and 3D parametric massing models exploring light vectors, material weights, and circulation flow.',
          },
          {
            stepNumber: 3,
            title: 'Detailed Engineering & Specification',
            description:
              'BIM coordination, structural calculation sets, artisan fabrication specifications, and permit documentation.',
          },
          {
            stepNumber: 4,
            title: 'Site Stewardship & Commissioning',
            description:
              'Dedicated construction observation, milestone verification, acoustic commissioning, and handover rituals.',
          },
        ],
      },
      testimonials: {
        sectionTitle: 'Client Perspectives & Endorsements',
        sectionSubtitle:
          'Hear from founders, cultural directors, and development partners whose visions we have transformed into built reality.',
        items: [
          {
            authorName: 'Evelyn Sterling',
            roleOrCompany: 'CEO, Apex Life Sciences Campus',
            rating: 5,
            quote:
              'Sample Business 1 brought an unprecedented caliber of spatial intelligence to our Austin headquarters. The building is not only an architectural triumph—it has actively supercharged our team recruitment and retention.',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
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
          href: '/contact',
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
        { id: 'cat-all', name: 'All Services' },
        { id: 'cat-masterplan', name: 'Masterplanning' },
        { id: 'cat-interior', name: 'Interior Curation' },
        { id: 'cat-feasibility', name: 'Feasibility & Advisory' },
      ],
      items: [
        {
          id: 'item-masterplan-civic',
          name: 'Civic & Cultural Masterplan Package',
          price: '$45,000',
          categoryIds: ['cat-masterplan'],
        },
        {
          id: 'item-residential-bespoke',
          name: 'Bespoke Private Residence Commission',
          price: '$85,000',
          categoryIds: ['cat-masterplan'],
        },
        {
          id: 'item-adaptive-reuse',
          name: 'Historic Heritage Adaptive Reuse Analysis',
          price: '$28,000',
          categoryIds: ['cat-masterplan', 'cat-feasibility'],
        },
        {
          id: 'item-interior-curation',
          name: 'Full-Scale Interior Palette & Furniture Specification',
          price: '$18,500',
          categoryIds: ['cat-interior'],
        },
        {
          id: 'item-acoustic-consult',
          name: 'Architectural Acoustic & Spatial Audio Modeling',
          price: '$12,000',
          categoryIds: ['cat-interior'],
        },
        {
          id: 'item-biophilic',
          name: 'Biophilic Material Selection & Lifecycle Audit',
          price: '$5,500',
          categoryIds: ['cat-interior'],
        },
        {
          id: 'item-zoning',
          name: 'Municipal Zoning & Permitting Package',
          price: '$7,800',
          categoryIds: ['cat-feasibility'],
        },
        {
          id: 'item-leed',
          name: 'LEED Platinum & Zero-Carbon Certification Strategy',
          price: '$9,500',
          categoryIds: ['cat-feasibility'],
        },
        {
          id: 'item-feasibility',
          name: 'Structural Feasibility Due Diligence',
          price: '$4,500',
          categoryIds: ['cat-feasibility'],
        },
      ],
    };

    // Strictly validate seed structures against central contracts
    const validatedContact = ContactInfoSchema.parse(sampleContact);
    const validatedHome = HomeContentSchema.parse(sampleHome);
    const validatedAbout = AboutContentSchema.parse(sampleAbout);
    const validatedCatalog = BusinessCatalogSchema.parse(sampleCatalog);

    // 1. Create Core Business with Identity & Contact Info
    const sampleBusiness = new Business({
      name: 'Sample Business 1',
      slug: 'sample-business-1',
      businessType: 'Architecture & Design Studio',
      tagline: sampleIdentity.tagline,
      category: sampleIdentity.category,
      logoUrl: sampleIdentity.logoUrl,
      contact: validatedContact,
      createdBy: superAdmin._id,
    });
    await sampleBusiness.save();

    // 2. Create Page-Specific Content Records Linked via businessId
    await Promise.all([
      HomeContentModel.create({
        businessId: sampleBusiness._id,
        ...validatedHome,
      }),
      AboutContentModel.create({
        businessId: sampleBusiness._id,
        ...validatedAbout,
      }),
      CatalogModel.create({
        businessId: sampleBusiness._id,
        ...validatedCatalog,
      }),
    ]);
  } finally {
    isSeeding = false;
  }
}
