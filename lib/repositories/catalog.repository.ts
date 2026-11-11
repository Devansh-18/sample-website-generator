import mongoose from 'mongoose';
import { CatalogModel, ICatalog } from '@/models/Catalog';
import { Business } from '@/models/Business';
import { connectToDatabase } from '@/lib/db/mongoose';
import { BusinessCatalog } from '@/lib/contracts/catalog.contract';
import { TenantContext } from './business.repository';

export class CatalogRepository {
  static async findByBusinessId(businessId: string | mongoose.Types.ObjectId): Promise<ICatalog | null> {
    await connectToDatabase();
    return CatalogModel.findOne({
      businessId: new mongoose.Types.ObjectId(businessId),
    })
      .lean<ICatalog>()
      .exec();
  }

  static async upsertByBusinessId(
    businessId: string | mongoose.Types.ObjectId,
    data: BusinessCatalog
  ): Promise<ICatalog> {
    await connectToDatabase();
    const bId = new mongoose.Types.ObjectId(businessId);
    const updated = await CatalogModel.findOneAndUpdate(
      { businessId: bId },
      { $set: { ...data, businessId: bId } },
      { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    )
      .lean<ICatalog>()
      .exec();

    return updated as ICatalog;
  }

  static async deleteByBusinessId(businessId: string | mongoose.Types.ObjectId): Promise<boolean> {
    await connectToDatabase();
    const result = await CatalogModel.deleteOne({
      businessId: new mongoose.Types.ObjectId(businessId),
    });
    return (result.deletedCount ?? 0) > 0;
  }

  static async getDistinctCategories(tenant: TenantContext): Promise<string[]> {
    await connectToDatabase();
    let businessIds: mongoose.Types.ObjectId[] | undefined;

    if (tenant.role !== 'super_admin') {
      const businesses = await Business.find({
        createdBy: new mongoose.Types.ObjectId(tenant.userId),
      })
        .select('_id')
        .lean();
      businessIds = businesses.map((b) => b._id);
    }

    const filter: Record<string, unknown> = {};
    if (businessIds) {
      filter.businessId = { $in: businessIds };
    }

    const categories = await CatalogModel.distinct('categories.name', filter);
    return categories
      .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
      .sort((a, b) => a.localeCompare(b));
  }
}

