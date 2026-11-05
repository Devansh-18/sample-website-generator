import { cache } from 'react';
import { BusinessRepository, TenantContext } from '@/lib/repositories/business.repository';
import { ensureSampleBusinessSeed } from '@/lib/db/seed-sample';
import {
  CreateBusinessInput,
  UpdateBusinessInput,
  BusinessOutput,
} from '@/lib/contracts/business.contract';

export class BusinessService {
  static async listBusinesses(tenant: TenantContext): Promise<BusinessOutput[]> {
    const list = await BusinessRepository.findManyByTenant(tenant);
    return list.map((b) => ({
      id: b._id.toString(),
      name: b.name,
      slug: b.slug,
      businessType: b.businessType,
      createdBy: b.createdBy.toString(),
      content: b.content,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    }));
  }

  static async getBusinessById(id: string, tenant: TenantContext): Promise<BusinessOutput> {
    const business = await BusinessRepository.findByIdAndTenant(id, tenant);
    if (!business) {
      throw new Error(`Business with ID "${id}" was not found or access is unauthorized`);
    }
    return {
      id: business._id.toString(),
      name: business.name,
      slug: business.slug,
      businessType: business.businessType,
      createdBy: business.createdBy.toString(),
      content: business.content,
      createdAt: business.createdAt,
      updatedAt: business.updatedAt,
    };
  }

  static getBusinessBySlug = cache(async (slug: string): Promise<BusinessOutput> => {
    let business = await BusinessRepository.findBySlug(slug);
    if (!business && slug.toLowerCase().trim() === 'sample-business-1') {
      try {
        await ensureSampleBusinessSeed();
        business = await BusinessRepository.findBySlug(slug);
      } catch (err) {
        console.error('Failed to auto-seed sample business 1:', err);
      }
    }
    if (!business) {
      throw new Error(`Business with slug "${slug}" was not found`);
    }
    return {
      id: business._id.toString(),
      name: business.name,
      slug: business.slug,
      businessType: business.businessType,
      createdBy: business.createdBy.toString(),
      content: business.content,
      createdAt: business.createdAt,
      updatedAt: business.updatedAt,
    };
  });

  static async createBusiness(
    tenant: TenantContext,
    input: CreateBusinessInput
  ): Promise<BusinessOutput> {
    const slugTaken = await BusinessRepository.existsBySlug(input.slug);
    if (slugTaken) {
      throw new Error(`Slug "${input.slug}" is already in use. Please choose another slug.`);
    }

    const created = await BusinessRepository.create({
      name: input.name,
      slug: input.slug,
      businessType: input.businessType,
      createdBy: tenant.userId,
      content: input.content,
    });

    return {
      id: created._id.toString(),
      name: created.name,
      slug: created.slug,
      businessType: created.businessType,
      createdBy: created.createdBy.toString(),
      content: created.content,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    };
  }

  static async updateBusiness(
    id: string,
    tenant: TenantContext,
    input: UpdateBusinessInput
  ): Promise<BusinessOutput> {
    if (input.slug) {
      const slugTaken = await BusinessRepository.existsBySlug(input.slug, id);
      if (slugTaken) {
        throw new Error(`Slug "${input.slug}" is already in use by another business.`);
      }
    }

    const updated = await BusinessRepository.update(id, tenant, input);
    if (!updated) {
      throw new Error(`Business not found or mutation unauthorized`);
    }

    return {
      id: updated._id.toString(),
      name: updated.name,
      slug: updated.slug,
      businessType: updated.businessType,
      createdBy: updated.createdBy.toString(),
      content: updated.content,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }

  static async deleteBusiness(id: string, tenant: TenantContext): Promise<void> {
    const deleted = await BusinessRepository.delete(id, tenant);
    if (!deleted) {
      throw new Error(`Business not found or deletion unauthorized`);
    }
  }
}
