import { cache } from 'react';
import { BusinessRepository, TenantContext } from '@/lib/repositories/business.repository';
import { HomeContentRepository } from '@/lib/repositories/home-content.repository';
import { AboutContentRepository } from '@/lib/repositories/about-content.repository';
import { CatalogRepository } from '@/lib/repositories/catalog.repository';
import {
  CreateBusinessInput,
  UpdateBusinessInput,
  BusinessOutput,
  CreateBusinessInputSchema,
  UpdateBusinessInputSchema,
} from '@/lib/contracts/business.contract';
import {
  HomePageData,
  AboutPageData,
  CatalogPageData,
  ContactPageData,
} from '@/lib/contracts/page-views.contract';
import { HomeContent } from '@/lib/contracts/home.contract';
import { AboutContent } from '@/lib/contracts/about.contract';
import { BusinessCatalog } from '@/lib/contracts/catalog.contract';
import { IBusiness } from '@/models/Business';
import { Inquiry } from '@/models/Inquiry';
import { MediaService } from '@/lib/services/media.service';

function toOutput(b: IBusiness): BusinessOutput {
  return {
    id: b._id.toString(),
    name: b.name,
    slug: b.slug,
    businessType: b.businessType,
    tagline: b.tagline,
    category: b.category || 'General Business',
    logoUrl: b.logoUrl,
    contact: b.contact || {},
    createdBy: b.createdBy.toString(),
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
  };
}

export class BusinessService {
  static async listBusinesses(tenant: TenantContext): Promise<BusinessOutput[]> {
    const list = await BusinessRepository.findManyByTenant(tenant);
    return list.map(toOutput);
  }

  static async getBusinessById(id: string, tenant: TenantContext): Promise<BusinessOutput> {
    const business = await BusinessRepository.findByIdAndTenant(id, tenant);
    if (!business) {
      throw new Error(`Business with ID "${id}" was not found or access is unauthorized`);
    }
    return toOutput(business);
  }

  static getBusinessBySlug = cache(async (slug: string): Promise<BusinessOutput> => {
    const business = await BusinessRepository.findBySlug(slug);
    if (!business) {
      throw new Error(`Business with slug "${slug}" was not found`);
    }
    return toOutput(business);
  });

  /* =========================================================================
     Concrete Query-Optimized Page View Resolvers
     Only queries what the specific page requires.
     ========================================================================= */

  static getHomePageData = cache(async (slug: string): Promise<HomePageData> => {
    const business = await BusinessService.getBusinessBySlug(slug);
    const homeRecord = await HomeContentRepository.findByBusinessId(business.id);

    // Provide safe defaults if content has not yet been populated
    const home: HomeContent = homeRecord
      ? {
          hero: homeRecord.hero,
          socialProof: homeRecord.socialProof,
          features: homeRecord.features,
          spotlight: homeRecord.spotlight,
          process: homeRecord.process,
          testimonials: homeRecord.testimonials,
          ctaBanner: homeRecord.ctaBanner,
        }
      : {
          hero: {
            headline: `Welcome to ${business.name}`,
            subheadline: business.tagline || 'Excellence in every detail.',
            primaryCta: { label: 'Explore', href: '#features' },
          },
          features: {
            sectionTitle: 'Our Capabilities',
            items: [
              {
                title: 'Quality Service',
                description: 'Tailored solutions designed for highest performance.',
              },
            ],
          },
        };

    return { business, home };
  });

  static getAboutPageData = cache(async (slug: string): Promise<AboutPageData> => {
    const business = await BusinessService.getBusinessBySlug(slug);
    const aboutRecord = await AboutContentRepository.findByBusinessId(business.id);

    const about: AboutContent = aboutRecord
      ? {
          hero: aboutRecord.hero,
          values: aboutRecord.values,
          impactStats: aboutRecord.impactStats,
          team: aboutRecord.team,
        }
      : {
          hero: {
            headline: `About ${business.name}`,
            missionStatement: business.tagline || 'Dedicated to crafting exceptional value for our clients.',
          },
        };

    return { business, about };
  });

  static getCatalogPageData = cache(async (slug: string): Promise<CatalogPageData> => {
    const business = await BusinessService.getBusinessBySlug(slug);
    const catalogRecord = await CatalogRepository.findByBusinessId(business.id);

    const catalog: BusinessCatalog = catalogRecord
      ? {
          categories: catalogRecord.categories || [],
          items: catalogRecord.items || [],
        }
      : {
          categories: [],
          items: [],
        };

    return { business, catalog };
  });

  static getContactPageData = cache(async (slug: string): Promise<ContactPageData> => {
    const business = await BusinessService.getBusinessBySlug(slug);
    return { business };
  });

  /* =========================================================================
     Domain CRUD Operations
     ========================================================================= */

  static async createBusiness(
    tenant: TenantContext,
    rawInput: CreateBusinessInput
  ): Promise<BusinessOutput> {
    const input = CreateBusinessInputSchema.parse(rawInput);
    const slugTaken = await BusinessRepository.existsBySlug(input.slug);
    if (slugTaken) {
      throw new Error(`Slug "${input.slug}" is already in use. Please choose another slug.`);
    }

    const created = await BusinessRepository.create({
      name: input.name,
      slug: input.slug,
      businessType: input.businessType,
      tagline: input.tagline,
      category: input.category,
      logoUrl: input.logoUrl,
      contact: input.contact,
      createdBy: tenant.userId,
    });

    return toOutput(created);
  }

  static async updateBusiness(
    id: string,
    tenant: TenantContext,
    rawInput: UpdateBusinessInput
  ): Promise<BusinessOutput> {
    const input = UpdateBusinessInputSchema.parse(rawInput);
    if (input.slug) {
      const slugTaken = await BusinessRepository.existsBySlug(input.slug, id);
      if (slugTaken) {
        throw new Error(`Slug "${input.slug}" is already in use by another business.`);
      }
    }

    // Capture previous logo if changed or cleared
    let previousLogo: string | undefined;
    if (input.logoUrl !== undefined) {
      const current = await BusinessRepository.findByIdAndTenant(id, tenant);
      if (current?.logoUrl && current.logoUrl !== input.logoUrl) {
        previousLogo = current.logoUrl;
      }
    }

    const updated = await BusinessRepository.update(id, tenant, input);
    if (!updated) {
      throw new Error(`Business not found or mutation unauthorized`);
    }

    if (previousLogo) {
      await MediaService.deleteMediaIfUnused(previousLogo, id);
    }

    return toOutput(updated);
  }

  static async getHomeContent(businessId: string): Promise<HomeContent | null> {
    return HomeContentRepository.findByBusinessId(businessId);
  }

  static async updateHomeContent(businessId: string, data: HomeContent): Promise<HomeContent> {
    // Collect previous media URLs in HomeContent before updating
    const existing = await HomeContentRepository.findByBusinessId(businessId);
    const oldUrls: string[] = [];
    if (existing) {
      if (existing.hero?.mediaUrl) oldUrls.push(existing.hero.mediaUrl);
      if (existing.spotlight?.mediaUrl) oldUrls.push(existing.spotlight.mediaUrl);
      existing.features?.items?.forEach((item) => {
        if (item.imageUrl) oldUrls.push(item.imageUrl);
      });
      existing.testimonials?.items?.forEach((t: { avatarUrl?: string }) => {
        if (t.avatarUrl) oldUrls.push(t.avatarUrl);
      });
    }

    const updated = await HomeContentRepository.upsertByBusinessId(businessId, data);

    // Collect new media URLs
    const newUrls: string[] = [];
    if (data.hero?.mediaUrl) newUrls.push(data.hero.mediaUrl);
    if (data.spotlight?.mediaUrl) newUrls.push(data.spotlight.mediaUrl);
    data.features?.items?.forEach((item: { imageUrl?: string }) => {
      if (item.imageUrl) newUrls.push(item.imageUrl);
    });
    data.testimonials?.items?.forEach((t: { avatarUrl?: string }) => {
      if (t.avatarUrl) newUrls.push(t.avatarUrl);
    });

    const removedUrls = oldUrls.filter((u) => !newUrls.includes(u));
    if (removedUrls.length > 0) {
      await MediaService.cleanupOrphanedMedia(removedUrls, businessId);
    }

    return updated;
  }

  static async getAboutContent(businessId: string): Promise<AboutContent | null> {
    return AboutContentRepository.findByBusinessId(businessId);
  }

  static async updateAboutContent(businessId: string, data: AboutContent): Promise<AboutContent> {
    // Collect previous media URLs in AboutContent before updating
    const existing = await AboutContentRepository.findByBusinessId(businessId);
    const oldUrls: string[] = [];
    if (existing) {
      existing.team?.members?.forEach((m) => {
        if (m.avatarUrl) oldUrls.push(m.avatarUrl);
      });
    }

    const updated = await AboutContentRepository.upsertByBusinessId(businessId, data);

    const newUrls: string[] = [];
    data.team?.members?.forEach((m) => {
      if (m.avatarUrl) newUrls.push(m.avatarUrl);
    });

    const removedUrls = oldUrls.filter((u) => !newUrls.includes(u));
    if (removedUrls.length > 0) {
      await MediaService.cleanupOrphanedMedia(removedUrls, businessId);
    }

    return updated;
  }

  static async getCatalog(businessId: string): Promise<BusinessCatalog> {
    const record = await CatalogRepository.findByBusinessId(businessId);
    return record || { categories: [], items: [] };
  }

  static async updateCatalog(businessId: string, data: BusinessCatalog): Promise<BusinessCatalog> {
    return CatalogRepository.upsertByBusinessId(businessId, data);
  }

  static async deleteBusiness(id: string, tenant: TenantContext): Promise<void> {
    // Collect all media URLs currently associated with this business before deletion
    const [business, home, about] = await Promise.all([
      BusinessRepository.findByIdAndTenant(id, tenant),
      HomeContentRepository.findByBusinessId(id),
      AboutContentRepository.findByBusinessId(id),
    ]);

    const mediaUrlsToPurge: string[] = [];
    if (business?.logoUrl) mediaUrlsToPurge.push(business.logoUrl);
    if (home?.hero?.mediaUrl) mediaUrlsToPurge.push(home.hero.mediaUrl);
    if (home?.spotlight?.mediaUrl) mediaUrlsToPurge.push(home.spotlight.mediaUrl);
    home?.features?.items?.forEach((i) => {
      if (i.imageUrl) mediaUrlsToPurge.push(i.imageUrl);
    });
    home?.testimonials?.items?.forEach((t: { avatarUrl?: string }) => {
      if (t.avatarUrl) mediaUrlsToPurge.push(t.avatarUrl);
    });
    about?.team?.members?.forEach((m) => {
      if (m.avatarUrl) mediaUrlsToPurge.push(m.avatarUrl);
    });

    const deleted = await BusinessRepository.delete(id, tenant);
    if (!deleted) {
      throw new Error(`Business not found or deletion unauthorized`);
    }

    // Cascade delete associated collections and inquiries
    await Promise.all([
      HomeContentRepository.deleteByBusinessId(id),
      AboutContentRepository.deleteByBusinessId(id),
      CatalogRepository.deleteByBusinessId(id),
      Inquiry.deleteMany({ businessId: id }),
    ]);

    // Clean up any photos from Cloudinary that are no longer referenced anywhere else
    if (mediaUrlsToPurge.length > 0) {
      await MediaService.cleanupOrphanedMedia(mediaUrlsToPurge, id);
    }
  }

  static async listCatalogCategories(tenant: TenantContext): Promise<string[]> {
    return CatalogRepository.getDistinctCategories(tenant);
  }
}
