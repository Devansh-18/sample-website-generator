import { generateCloudinarySignature } from '@/lib/media/cloudinary';
import { MediaRepository } from '@/lib/repositories/media.repository';
import { TenantContext } from '@/lib/repositories/business.repository';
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
}
