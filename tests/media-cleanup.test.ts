import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MediaService } from '../lib/services/media.service';
import { Business } from '../models/Business';
import { HomeContentModel } from '../models/HomeContent';
import { AboutContentModel } from '../models/AboutContent';
import { Media } from '../models/Media';
import { MediaRepository } from '../lib/repositories/media.repository';
import * as cloudinaryModule from '../lib/media/cloudinary';

vi.mock('../lib/db/mongoose', () => ({
  connectToDatabase: vi.fn().mockResolvedValue(true),
}));

vi.mock('../models/Business', () => ({
  Business: {
    findOne: vi.fn(),
  },
}));

vi.mock('../models/HomeContent', () => ({
  HomeContentModel: {
    findOne: vi.fn(),
  },
}));

vi.mock('../models/AboutContent', () => ({
  AboutContentModel: {
    findOne: vi.fn(),
  },
}));

vi.mock('../models/Media', () => ({
  Media: {
    findOne: vi.fn(),
    deleteOne: vi.fn(),
  },
}));

vi.mock('../lib/repositories/media.repository', () => ({
  MediaRepository: {
    findById: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('Media Lifecycle & Cloud Storage Cleanup', () => {
  const mockDestroy = vi.fn().mockResolvedValue({ result: 'ok' });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(cloudinaryModule, 'getCloudinaryClient').mockReturnValue({
      uploader: {
        destroy: mockDestroy,
      },
    } as any);
  });

  it('detects when an image is actively in use by Business logo', async () => {
    vi.mocked(Business.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({ _id: 'b1' }),
      }),
    } as any);

    const inUse = await MediaService.isMediaInUse('https://res.cloudinary.com/demo/image/upload/sample.jpg');
    expect(inUse).toBe(true);
  });

  it('detects when an image is actively in use by HomeContent features', async () => {
    vi.mocked(Business.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(null),
      }),
    } as any);

    vi.mocked(HomeContentModel.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({ _id: 'h1' }),
      }),
    } as any);

    const inUse = await MediaService.isMediaInUse('https://res.cloudinary.com/demo/image/upload/feature.jpg');
    expect(inUse).toBe(true);
  });

  it('detects when an image is actively in use by AboutContent team avatars', async () => {
    vi.mocked(Business.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(null),
      }),
    } as any);

    vi.mocked(HomeContentModel.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(null),
      }),
    } as any);

    vi.mocked(AboutContentModel.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({ _id: 'a1' }),
      }),
    } as any);

    const inUse = await MediaService.isMediaInUse('https://res.cloudinary.com/demo/image/upload/avatar.jpg');
    expect(inUse).toBe(true);
  });

  it('returns false when an image is not referenced anywhere in the database', async () => {
    vi.mocked(Business.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(null),
      }),
    } as any);

    vi.mocked(HomeContentModel.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(null),
      }),
    } as any);

    vi.mocked(AboutContentModel.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(null),
      }),
    } as any);

    const inUse = await MediaService.isMediaInUse('https://res.cloudinary.com/demo/image/upload/unused.jpg');
    expect(inUse).toBe(false);
  });

  it('does NOT delete from cloud storage if photo is in use', async () => {
    vi.mocked(Business.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({ _id: 'b1' }),
      }),
    } as any);

    const deleted = await MediaService.deleteMediaIfUnused('https://res.cloudinary.com/demo/image/upload/active.jpg');
    expect(deleted).toBe(false);
    expect(mockDestroy).not.toHaveBeenCalled();
  });

  it('deletes from cloud storage and database if photo is NOT in use anywhere', async () => {
    // Unused
    vi.mocked(Business.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({ lean: vi.fn().mockResolvedValue(null) }),
    } as any);
    vi.mocked(HomeContentModel.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({ lean: vi.fn().mockResolvedValue(null) }),
    } as any);
    vi.mocked(AboutContentModel.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({ lean: vi.fn().mockResolvedValue(null) }),
    } as any);

    // Media record exists
    vi.mocked(Media.findOne).mockResolvedValue({
      _id: 'm123',
      publicId: 'businesses/sample_unused',
    } as any);

    const deleted = await MediaService.deleteMediaIfUnused('https://res.cloudinary.com/demo/image/upload/sample_unused.jpg');
    expect(deleted).toBe(true);
    expect(mockDestroy).toHaveBeenCalledWith('businesses/sample_unused');
    expect(Media.deleteOne).toHaveBeenCalledWith({ _id: 'm123' });
  });

  it('prevents direct deletion in Media Library if photo is currently in use', async () => {
    vi.mocked(MediaRepository.findById).mockResolvedValue({
      _id: 'm1',
      publicId: 'businesses/in_use_asset',
      secureUrl: 'https://res.cloudinary.com/demo/image/upload/in_use_asset.jpg',
      uploadedBy: 'user1',
    } as any);

    // Active in Business
    vi.mocked(Business.findOne).mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({ _id: 'b1' }),
      }),
    } as any);

    await expect(
      MediaService.deleteMediaById('m1', { userId: 'user1', role: 'admin' })
    ).rejects.toThrow(/actively used by a business page/);

    expect(mockDestroy).not.toHaveBeenCalled();
  });
});

