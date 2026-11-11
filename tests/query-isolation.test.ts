import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BusinessService } from '../lib/services/business.service';
import { BusinessRepository } from '../lib/repositories/business.repository';
import { HomeContentRepository } from '../lib/repositories/home-content.repository';
import { AboutContentRepository } from '../lib/repositories/about-content.repository';
import { CatalogRepository } from '../lib/repositories/catalog.repository';
import { IBusiness } from '../models/Business';
import mongoose from 'mongoose';

vi.mock('../lib/repositories/business.repository', () => ({
  BusinessRepository: {
    findBySlug: vi.fn(),
  },
}));

vi.mock('../lib/repositories/home-content.repository', () => ({
  HomeContentRepository: {
    findByBusinessId: vi.fn(),
  },
}));

vi.mock('../lib/repositories/about-content.repository', () => ({
  AboutContentRepository: {
    findByBusinessId: vi.fn(),
  },
}));

vi.mock('../lib/repositories/catalog.repository', () => ({
  CatalogRepository: {
    findByBusinessId: vi.fn(),
  },
}));

describe('Query-Optimized Route Data Isolation', () => {
  const mockBusinessId = new mongoose.Types.ObjectId();
  const mockBusiness: IBusiness = {
    _id: mockBusinessId,
    slug: 'sample-business-1',
    name: 'Sample Business 1',
    businessType: 'Architecture',
    tagline: 'Timeless spaces',
    category: 'Architecture Studio',
    contact: {
      email: 'studio@sample.com',
      phone: '+1 555-0100',
    },
    createdBy: new mongoose.Types.ObjectId(),
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as IBusiness;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(BusinessRepository.findBySlug).mockResolvedValue(mockBusiness);
  });

  it('Home Page Query strictly fetches Business and HomeContent, never AboutContent or Catalog', async () => {
    const mockHome = {
      hero: {
        headline: 'Spaces That Inspire',
        subheadline: 'Crafting excellence',
        primaryCta: { label: 'Explore', href: '#features' },
      },
      features: {
        sectionTitle: 'Disciplines',
        items: [{ title: 'Design', description: 'Bespoke design' }],
      },
    };
    vi.mocked(HomeContentRepository.findByBusinessId).mockResolvedValue(mockHome as any);

    const result = await BusinessService.getHomePageData('sample-business-1');

    expect(BusinessRepository.findBySlug).toHaveBeenCalledWith('sample-business-1');
    expect(HomeContentRepository.findByBusinessId).toHaveBeenCalledWith(mockBusinessId.toString());
    expect(AboutContentRepository.findByBusinessId).not.toHaveBeenCalled();
    expect(CatalogRepository.findByBusinessId).not.toHaveBeenCalled();

    expect(result.business.name).toBe('Sample Business 1');
    expect(result.home.hero.headline).toBe('Spaces That Inspire');
    expect((result as any).about).toBeUndefined();
    expect((result as any).catalog).toBeUndefined();
  });

  it('About Page Query strictly fetches Business and AboutContent, never HomeContent or Catalog', async () => {
    const mockAbout = {
      hero: {
        headline: 'Our Heritage',
        missionStatement: 'Elevating human potential',
      },
      values: {
        sectionTitle: 'Principles',
        pillars: [{ title: 'Integrity', description: 'Honest materials' }],
      },
    };
    vi.mocked(AboutContentRepository.findByBusinessId).mockResolvedValue(mockAbout as any);

    const result = await BusinessService.getAboutPageData('sample-business-1');

    expect(BusinessRepository.findBySlug).toHaveBeenCalledWith('sample-business-1');
    expect(AboutContentRepository.findByBusinessId).toHaveBeenCalledWith(mockBusinessId.toString());
    expect(HomeContentRepository.findByBusinessId).not.toHaveBeenCalled();
    expect(CatalogRepository.findByBusinessId).not.toHaveBeenCalled();

    expect(result.business.name).toBe('Sample Business 1');
    expect(result.about.hero.headline).toBe('Our Heritage');
    expect((result as any).home).toBeUndefined();
    expect((result as any).catalog).toBeUndefined();
  });

  it('Catalog Page Query strictly fetches Business and Catalog, never HomeContent or AboutContent', async () => {
    const mockCatalog = {
      categories: [{ id: 'cat-1', name: 'Masterplanning' }],
      items: [{ id: 'item-1', name: 'Civic Project', price: '$45,000', categoryIds: ['cat-1'] }],
    };
    vi.mocked(CatalogRepository.findByBusinessId).mockResolvedValue(mockCatalog as any);

    const result = await BusinessService.getCatalogPageData('sample-business-1');

    expect(BusinessRepository.findBySlug).toHaveBeenCalledWith('sample-business-1');
    expect(CatalogRepository.findByBusinessId).toHaveBeenCalledWith(mockBusinessId.toString());
    expect(HomeContentRepository.findByBusinessId).not.toHaveBeenCalled();
    expect(AboutContentRepository.findByBusinessId).not.toHaveBeenCalled();

    expect(result.business.name).toBe('Sample Business 1');
    expect(result.catalog.items).toHaveLength(1);
    expect((result as any).home).toBeUndefined();
    expect((result as any).about).toBeUndefined();
  });

  it('Contact Page Query strictly fetches Business and resolves footer coordinates directly with zero secondary queries', async () => {
    const result = await BusinessService.getContactPageData('sample-business-1');

    expect(BusinessRepository.findBySlug).toHaveBeenCalledWith('sample-business-1');
    expect(HomeContentRepository.findByBusinessId).not.toHaveBeenCalled();
    expect(AboutContentRepository.findByBusinessId).not.toHaveBeenCalled();
    expect(CatalogRepository.findByBusinessId).not.toHaveBeenCalled();

    expect(result.business.contact.email).toBe('studio@sample.com');
    expect((result as any).home).toBeUndefined();
    expect((result as any).about).toBeUndefined();
    expect((result as any).catalog).toBeUndefined();
  });
});

