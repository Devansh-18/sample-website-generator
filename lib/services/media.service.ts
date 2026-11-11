import mongoose from 'mongoose';
import { generateCloudinarySignature, getCloudinaryClient } from '@/lib/media/cloudinary';
import { MediaRepository } from '@/lib/repositories/media.repository';
import { TenantContext } from '@/lib/repositories/business.repository';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Business } from '@/models/Business';
import { HomeContentModel } from '@/models/HomeContent';
import { AboutContentModel } from '@/models/AboutContent';
import { Media } from '@/models/Media';
import { getEnv } from '@/lib/config/env';
import {
  MediaSignRequest,
  MediaSignResponse,
  CreateMediaInput,
  MediaOutput,
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_MEDIA_SIZE_BYTES,
} from '@/lib/contracts/media.contract';

export class MediaService {
  /**
   * Generates signed upload parameters for direct client-side upload to Cloudinary.
   * Strictly enforces image MIME types and 5MB size limit.
   */
  static generateUploadSignature(input: MediaSignRequest): MediaSignResponse {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(input.fileType as typeof ALLOWED_IMAGE_MIME_TYPES[number])) {
      throw new Error(`Upload rejected: File type "${input.fileType}" is not allowed. Only images (JPEG, PNG, WebP, SVG) are permitted.`);
    }

    if (input.fileSize > MAX_MEDIA_SIZE_BYTES) {
      throw new Error(`Upload rejected: File size (${Math.round(input.fileSize / 1024)}KB) exceeds the 5MB limit.`);
    }

    const timestamp = Math.round(new Date().getTime() / 1000);
    const folder = input.folder || 'businesses';

    const paramsToSign = {
      folder,
      timestamp,
    };

    const signed = generateCloudinarySignature(paramsToSign);

    return {
      signature: signed.signature,
      timestamp: signed.timestamp,
      apiKey: signed.apiKey,
      cloudName: signed.cloudName,
      folder,
    };
  }

  /**
   * Persists Cloudinary uploaded asset metadata into the normalized Media collection.
   */
  static async recordUploadedMedia(
    tenant: TenantContext,
    input: CreateMediaInput
  ): Promise<MediaOutput> {
    const saved = await MediaRepository.create({
      publicId: input.publicId,
      provider: input.provider,
      url: input.url,
      secureUrl: input.secureUrl,
      format: input.format,
      width: input.width,
      height: input.height,
      bytes: input.bytes,
      alt: input.alt,
      businessTypes: input.businessTypes || [],
      uploadedBy: tenant.userId,
    });

    return {
      id: saved._id.toString(),
      publicId: saved.publicId,
      provider: saved.provider,
      url: saved.url,
      secureUrl: saved.secureUrl,
      format: saved.format,
      width: saved.width,
      height: saved.height,
      bytes: saved.bytes,
      alt: saved.alt,
      businessTypes: saved.businessTypes || [],
      uploadedBy: saved.uploadedBy.toString(),
      createdAt: saved.createdAt,
    };
  }

  static async listMedia(tenant: TenantContext, businessType?: string): Promise<MediaOutput[]> {
    const list = await MediaRepository.findManyByTenant(tenant, businessType);
    return list.map((m) => ({
      id: m._id.toString(),
      publicId: m.publicId,
      provider: m.provider,
      url: m.url,
      secureUrl: m.secureUrl,
      format: m.format,
      width: m.width,
      height: m.height,
      bytes: m.bytes,
      alt: m.alt,
      businessTypes: m.businessTypes || [],
      uploadedBy: m.uploadedBy.toString(),
      createdAt: m.createdAt,
    }));
  }

  /**
   * Checks whether a given image URL is actively referenced by any Business, HomeContent, or AboutContent document.
   */
  static async isMediaInUse(url: string, excludeBusinessId?: string): Promise<boolean> {
    if (!url || typeof url !== 'string' || !url.trim()) return false;
    await connectToDatabase();

    const normalizedUrl = url.trim();

    const businessExclude = excludeBusinessId
      ? { _id: { $ne: new mongoose.Types.ObjectId(excludeBusinessId) } }
      : {};
    const contentExclude = excludeBusinessId
      ? { businessId: { $ne: new mongoose.Types.ObjectId(excludeBusinessId) } }
      : {};

    // 1. Check Business logoUrl
    const business = await Business.findOne({
      logoUrl: normalizedUrl,
      ...businessExclude,
    })
      .select('_id')
      .lean();
    if (business) return true;

    // 2. Check HomeContent sections (hero, spotlight, features, testimonials)
    const home = await HomeContentModel.findOne({
      ...contentExclude,
      $or: [
        { 'hero.mediaUrl': normalizedUrl },
        { 'spotlight.mediaUrl': normalizedUrl },
        { 'features.items.imageUrl': normalizedUrl },
        { 'testimonials.items.avatarUrl': normalizedUrl },
      ],
    })
      .select('_id')
      .lean();
    if (home) return true;

    // 3. Check AboutContent team member avatars
    const about = await AboutContentModel.findOne({
      ...contentExclude,
      'team.members.avatarUrl': normalizedUrl,
    })
      .select('_id')
      .lean();
    if (about) return true;

    return false;
  }

  /**
   * Deletes an image from Cloudinary and Media collection IF no other place in the database uses it.
   */
  static async deleteMediaIfUnused(url: string, excludeBusinessId?: string): Promise<boolean> {
    if (!url || typeof url !== 'string' || !url.trim()) return false;
    await connectToDatabase();

    const inUse = await this.isMediaInUse(url, excludeBusinessId);
    if (inUse) {
      return false; // Still referenced elsewhere, skip cloud deletion
    }

    // Try finding the record in Media collection
    const media = await Media.findOne({
      $or: [{ secureUrl: url.trim() }, { url: url.trim() }],
    });

    if (media && media.publicId) {
      try {
        const client = getCloudinaryClient();
        await client.uploader.destroy(media.publicId);
      } catch (err) {
        console.error(`Failed to destroy Cloudinary asset "${media.publicId}":`, err);
      }
      await Media.deleteOne({ _id: media._id });
      return true;
    }

    // If not in Media collection, check if it's a Cloudinary asset belonging to our cloud
    try {
      const env = getEnv();
      if (url.includes(`res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}`)) {
        const match = url.match(/\/upload\/(?:v\d+\/)?([^\.]+)/);
        if (match && match[1]) {
          const publicId = match[1];
          const client = getCloudinaryClient();
          await client.uploader.destroy(publicId);
          return true;
        }
      }
    } catch (err) {
      console.error('Failed to parse Cloudinary URL for cleanup:', err);
    }

    return false;
  }

  /**
   * Cleans up an array of candidate URLs that were removed during an update or deletion.
   */
  static async cleanupOrphanedMedia(candidateUrls: string[], excludeBusinessId?: string): Promise<number> {
    const validUrls = Array.from(new Set(candidateUrls.filter((u) => u && typeof u === 'string' && u.trim().length > 0)));
    let deletedCount = 0;
    for (const url of validUrls) {
      const deleted = await this.deleteMediaIfUnused(url, excludeBusinessId);
      if (deleted) deletedCount++;
    }
    return deletedCount;
  }

  /**
   * Deletes a media asset by ID via user action in the Media Library.
   * Strictly prevents deletion if the media is actively referenced by any business entity.
   */
  static async deleteMediaById(id: string, tenant: TenantContext): Promise<{ success: boolean; message?: string }> {
    await connectToDatabase();
    const media = await MediaRepository.findById(id);
    if (!media) {
      throw new Error('Media asset not found');
    }

    if (tenant.role !== 'super_admin' && media.uploadedBy.toString() !== tenant.userId) {
      throw new Error('Unauthorized to delete this media asset');
    }

    const inUse = await this.isMediaInUse(media.secureUrl);
    if (inUse) {
      throw new Error('Cannot delete photo: it is actively used by a business page or section.');
    }

    try {
      const client = getCloudinaryClient();
      await client.uploader.destroy(media.publicId);
    } catch (err) {
      console.error(`Cloudinary deletion error for "${media.publicId}":`, err);
    }

    await MediaRepository.delete(id, tenant);
    return { success: true };
  }
}
