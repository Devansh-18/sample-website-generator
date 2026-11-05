import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Media, IMedia } from '@/models/Media';
import { TenantContext } from './business.repository';

export class MediaRepository {
  static async findManyByTenant(tenant: TenantContext, businessType?: string): Promise<IMedia[]> {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};

    if (tenant.role !== 'super_admin') {
      filter.uploadedBy = new mongoose.Types.ObjectId(tenant.userId);
    }

    if (businessType) {
      filter.businessTypes = { $in: [businessType] };
    }

    return Media.find(filter)
      .select('_id publicId provider url secureUrl format width height bytes alt businessTypes uploadedBy createdAt')
      .sort({ createdAt: -1 })
      .lean<IMedia[]>()
      .exec();
  }

  static async findById(id: string): Promise<IMedia | null> {
    await connectToDatabase();
    return Media.findById(id)
      .select('_id publicId provider url secureUrl format width height bytes alt businessTypes uploadedBy createdAt')
      .lean<IMedia>()
      .exec();
  }

  static async create(data: {
    publicId: string;
    provider: 'cloudinary';
    url: string;
    secureUrl: string;
    format: string;
    width?: number;
    height?: number;
    bytes: number;
    alt?: string;
    businessTypes?: string[];
    uploadedBy: string;
  }): Promise<IMedia> {
    await connectToDatabase();
    const media = new Media({
      publicId: data.publicId,
      provider: data.provider,
      url: data.url,
      secureUrl: data.secureUrl,
      format: data.format,
      width: data.width,
      height: data.height,
      bytes: data.bytes,
      alt: data.alt,
      businessTypes: data.businessTypes || [],
      uploadedBy: new mongoose.Types.ObjectId(data.uploadedBy),
    });
    const saved = await media.save();
    return saved.toObject();
  }

  static async delete(id: string, tenant: TenantContext): Promise<boolean> {
    await connectToDatabase();
    const filter: Record<string, unknown> = {
      _id: new mongoose.Types.ObjectId(id),
    };
    if (tenant.role !== 'super_admin') {
      filter.uploadedBy = new mongoose.Types.ObjectId(tenant.userId);
    }
    const result = await Media.deleteOne(filter);
    return (result.deletedCount ?? 0) > 0;
  }
}
