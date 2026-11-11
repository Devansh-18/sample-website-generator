import { describe, it, expect, vi, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import { HomeContentRepository } from '../lib/repositories/home-content.repository';
import { AboutContentRepository } from '../lib/repositories/about-content.repository';
import { HomeContentModel } from '../models/HomeContent';
import { AboutContentModel } from '../models/AboutContent';
import { HomeContentSchema, AboutContentSchema } from '../lib/contracts/business.contract';

vi.mock('../lib/db/mongoose', () => ({
  connectToDatabase: vi.fn().mockResolvedValue(true),
}));

vi.mock('../models/HomeContent', () => ({
  HomeContentModel: {
    findOneAndUpdate: vi.fn(),
  },
}));

vi.mock('../models/AboutContent', () => ({
  AboutContentModel: {
    findOneAndUpdate: vi.fn(),
  },
}));

describe('HomeContent & AboutContent Repository Upsert Lifecycle', () => {
  const businessId = new mongoose.Types.ObjectId().toString();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sets all provided HomeContent sections without $unset when optional sections exist', async () => {
    const parsed = HomeContentSchema.parse({
      hero: {
        headline: 'Hero Title',
        subheadline: 'Hero Subheadline',
        primaryCta: { label: 'Explore', href: '#features' },
        secondaryCta: { label: 'Contact', href: '/00000/contact' },
      },
      socialProof: {
        headline: 'Trusted Worldwide',
        metrics: [{ metric: '15+', label: 'Years Experience', suffix: 'yrs' }],
      },
      features: {
        sectionTitle: 'Capabilities',
        sectionSubtitle: 'Full service range',
        items: [{ title: 'Design', description: 'End to end design', iconName: 'Sparkles', price: '$500' }],
      },
      spotlight: {
        title: 'Flagship Work',
        description: 'Signature case study',
        highlights: [{ label: 'Timeline', value: '6 Weeks' }],
        mediaUrl: 'https://example.com/spotlight.jpg',
        cta: { label: 'See Catalog', href: '/00000/catalog' },
      },
      process: {
        sectionTitle: 'Our Process',
        sectionSubtitle: 'Step by step',
        steps: [{ stepNumber: 1, title: 'Consult', description: 'Discovery call' }],
      },
      testimonials: {
        sectionTitle: 'Testimonials',
        sectionSubtitle: 'Kind words',
        items: [{ authorName: 'Jane Doe', roleOrCompany: 'CEO', rating: 5, quote: 'Outstanding craft.' }],
      },
      ctaBanner: {
        headline: 'Start Today',
        subheadline: 'Reach out now',
        primaryCta: { label: 'Contact Us', href: '/00000/contact' },
      },
    });

    vi.mocked(HomeContentModel.findOneAndUpdate).mockReturnValue({
      lean: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue({ ...parsed, businessId }),
      }),
    } as never);

    const result = await HomeContentRepository.upsertByBusinessId(businessId, parsed);
    expect(result.spotlight?.title).toBe('Flagship Work');

    const [, updateDoc] = vi.mocked(HomeContentModel.findOneAndUpdate).mock.calls[0];
    expect(updateDoc).toHaveProperty('$set');
    expect(updateDoc).not.toHaveProperty('$unset');
    expect((updateDoc as Record<string, Record<string, unknown>>).$set.testimonials).toEqual(parsed.testimonials);
  });

  it('$unsets cleared optional HomeContent sections on update', async () => {
    const parsed = HomeContentSchema.parse({
      hero: {
        headline: 'Minimal Hero',
        subheadline: 'Minimal Subheadline',
        primaryCta: { label: 'Explore', href: '#features' },
      },
      features: {
        sectionTitle: 'Capabilities',
        items: [{ title: 'Item', description: 'Details' }],
      },
    });

    vi.mocked(HomeContentModel.findOneAndUpdate).mockReturnValue({
      lean: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue({ ...parsed, businessId }),
      }),
    } as never);

    await HomeContentRepository.upsertByBusinessId(businessId, parsed);

    const [, updateDoc] = vi.mocked(HomeContentModel.findOneAndUpdate).mock.calls[0];
    expect(updateDoc).toHaveProperty('$unset');
    expect((updateDoc as Record<string, Record<string, number>>).$unset).toEqual({
      socialProof: 1,
      spotlight: 1,
      process: 1,
      testimonials: 1,
      ctaBanner: 1,
    });
  });

  it('sets and $unsets optional AboutContent sections accurately', async () => {
    const fullAbout = AboutContentSchema.parse({
      hero: { headline: 'Our Story', missionStatement: 'Crafting excellence.' },
      values: {
        sectionTitle: 'Principles',
        pillars: [{ title: 'Craft', description: 'High precision', iconName: 'Award' }],
      },
      impactStats: {
        stats: [{ value: '500+', label: 'Projects', description: 'Worldwide' }],
      },
      team: {
        sectionTitle: 'Leadership',
        sectionSubtitle: 'Meet the principals',
        members: [{ name: 'Sam Lee', role: 'Founder', bio: 'Architect since 2010.' }],
      },
    });

    vi.mocked(AboutContentModel.findOneAndUpdate).mockReturnValue({
      lean: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue({ ...fullAbout, businessId }),
      }),
    } as never);

    await AboutContentRepository.upsertByBusinessId(businessId, fullAbout);
    const [, firstUpdateDoc] = vi.mocked(AboutContentModel.findOneAndUpdate).mock.calls[0];
    expect(firstUpdateDoc).not.toHaveProperty('$unset');
    expect((firstUpdateDoc as Record<string, Record<string, unknown>>).$set.team).toEqual(fullAbout.team);

    const minimalAbout = AboutContentSchema.parse({
      hero: { headline: 'Our Story', missionStatement: 'Crafting excellence.' },
    });

    await AboutContentRepository.upsertByBusinessId(businessId, minimalAbout);
    const [, secondUpdateDoc] = vi.mocked(AboutContentModel.findOneAndUpdate).mock.calls[1];
    expect((secondUpdateDoc as Record<string, Record<string, number>>).$unset).toEqual({
      values: 1,
      impactStats: 1,
      team: 1,
    });
  });
});

