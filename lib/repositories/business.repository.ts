import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Business, IBusiness } from '@/models/Business';
import { UserRole } from '@/lib/contracts/auth.contract';

export interface TenantContext {
  userId: string;
  role: UserRole;
}

export class BusinessRepository {
  static async findManyByTenant(tenant: TenantContext): Promise<IBusiness[]> {
    await connectToDatabase();
    const filter =
      tenant.role === 'super_admin'
        ? {}
        : { createdBy: new mongoose.Types.ObjectId(tenant.userId) };

    return Business.find(filter)
      .select('_id name slug businessType createdBy content createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean<IBusiness[]>()
      .exec();
  }

  static async findByIdAndTenant(id: string, tenant: TenantContext): Promise<IBusiness | null> {
    await connectToDatabase();
    const filter: Record<string, unknown> = {
      _id: new mongoose.Types.ObjectId(id),
    };

    if (tenant.role !== 'super_admin') {
      filter.createdBy = new mongoose.Types.ObjectId(tenant.userId);
    }

    return Business.findOne(filter)
      .select('_id name slug businessType createdBy content createdAt updatedAt')
      .lean<IBusiness>()
      .exec();
  }

  static async findBySlug(slug: string): Promise<IBusiness | null> {
    await connectToDatabase();
    return Business.findOne({ slug: slug.toLowerCase().trim() })
      .select('_id name slug businessType createdBy content createdAt updatedAt')
      .lean<IBusiness>()
      .exec();
  }

  static async existsBySlug(slug: string, excludeId?: string): Promise<boolean> {
    await connectToDatabase();
    const filter: Record<string, unknown> = {
      slug: slug.toLowerCase().trim(),
    };
    if (excludeId) {
      filter._id = { $ne: new mongoose.Types.ObjectId(excludeId) };
    }
    const count = await Business.countDocuments(filter);
    return count > 0;
  }

  static async create(data: {
    name: string;
    slug: string;
    businessType?: string;
    createdBy: string;
    content?: Record<string, unknown>;
  }): Promise<IBusiness> {
    await connectToDatabase();
    const business = new Business({
      name: data.name.trim(),
      slug: data.slug.toLowerCase().trim(),
      businessType: data.businessType?.trim(),
      createdBy: new mongoose.Types.ObjectId(data.createdBy),
      content: data.content || {},
    });
    const saved = await business.save();
    return saved.toObject();
  }

  static async update(
    id: string,
    tenant: TenantContext,
    data: { name?: string; slug?: string; businessType?: string; content?: Record<string, unknown> }
  ): Promise<IBusiness | null> {
    await connectToDatabase();
    const filter: Record<string, unknown> = {
      _id: new mongoose.Types.ObjectId(id),
    };
    if (tenant.role !== 'super_admin') {
      filter.createdBy = new mongoose.Types.ObjectId(tenant.userId);
    }

    const updatePayload: Record<string, unknown> = {};
    if (data.name !== undefined) updatePayload.name = data.name.trim();
    if (data.slug !== undefined) updatePayload.slug = data.slug.toLowerCase().trim();
    if (data.businessType !== undefined) updatePayload.businessType = data.businessType.trim();
    if (data.content !== undefined) updatePayload.content = data.content;

    return Business.findOneAndUpdate(filter, { $set: updatePayload }, { new: true })
      .select('_id name slug businessType createdBy content createdAt updatedAt')
      .lean<IBusiness>()
      .exec();
  }

  static async delete(id: string, tenant: TenantContext): Promise<boolean> {
    await connectToDatabase();
    const filter: Record<string, unknown> = {
      _id: new mongoose.Types.ObjectId(id),
    };
    if (tenant.role !== 'super_admin') {
      filter.createdBy = new mongoose.Types.ObjectId(tenant.userId);
    }
    const result = await Business.deleteOne(filter);
    return (result.deletedCount ?? 0) > 0;
  }
}
