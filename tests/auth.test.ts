import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from '../lib/services/auth.service';
import { UserRepository } from '../lib/repositories/user.repository';
import { ensureSampleBusinessSeed } from '../lib/db/seed-sample';
import { verifyPassword } from '../lib/auth/password';
import { IUser } from '../models/User';
import mongoose from 'mongoose';

process.env.MONGODB_URI = 'mongodb://localhost:27017/test_db';
process.env.JWT_SECRET = 'a_very_long_secret_key_at_least_32_characters_123';
process.env.JWT_EXPIRES_IN = '7d';
process.env.SUPER_ADMIN_EMAIL = 'admin@example.com';
process.env.SUPER_ADMIN_PASSWORD = 'securePassword123';
process.env.SUPER_ADMIN_NAME = 'Admin User';
process.env.CLOUDINARY_CLOUD_NAME = 'my_cloud';
process.env.CLOUDINARY_API_KEY = '1234567890';
process.env.CLOUDINARY_API_SECRET = 'abcdefghij';
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
(process.env as Record<string, string | undefined>).NODE_ENV = 'test';

vi.mock('../lib/repositories/user.repository', () => ({
  UserRepository: {
    findByEmail: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock('../lib/db/mongoose', () => ({
  connectToDatabase: vi.fn().mockResolvedValue(true),
}));

vi.mock('../models/Business', () => {
  class MockBusiness {
    _id = new mongoose.Types.ObjectId('507f191e810c19729de860aa');
    save = vi.fn().mockResolvedValue(true);
    static findOne = vi.fn().mockResolvedValue(null);
    static deleteOne = vi.fn().mockResolvedValue({ deletedCount: 1 });
  }
  return {
    Business: MockBusiness,
  };
});

vi.mock('../models/HomeContent', () => ({
  HomeContentModel: {
    create: vi.fn().mockResolvedValue({}),
    deleteMany: vi.fn().mockResolvedValue({ deletedCount: 0 }),
  },
  HomeContent: {
    create: vi.fn().mockResolvedValue({}),
    deleteMany: vi.fn().mockResolvedValue({ deletedCount: 0 }),
  },
}));

vi.mock('../models/AboutContent', () => ({
  AboutContentModel: {
    create: vi.fn().mockResolvedValue({}),
    deleteMany: vi.fn().mockResolvedValue({ deletedCount: 0 }),
  },
  AboutContent: {
    create: vi.fn().mockResolvedValue({}),
    deleteMany: vi.fn().mockResolvedValue({ deletedCount: 0 }),
  },
}));

vi.mock('../models/Catalog', () => ({
  CatalogModel: {
    create: vi.fn().mockResolvedValue({}),
    deleteMany: vi.fn().mockResolvedValue({ deletedCount: 0 }),
  },
  Catalog: {
    create: vi.fn().mockResolvedValue({}),
    deleteMany: vi.fn().mockResolvedValue({ deletedCount: 0 }),
  },
}));

vi.mock('../models/Inquiry', () => ({
  Inquiry: {
    deleteMany: vi.fn().mockResolvedValue({ deletedCount: 0 }),
  },
}));

vi.mock('../models/User', () => ({
  User: {
    findOne: vi.fn().mockResolvedValue({ _id: '507f191e810c19729de860ea' }),
  },
}));

vi.mock('../lib/auth/password', () => ({
  hashPassword: vi.fn().mockResolvedValue('hashed_pw'),
  verifyPassword: vi.fn().mockResolvedValue(true),
}));

describe('AuthService & Login Lifecycle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockSuperAdmin = {
    _id: new mongoose.Types.ObjectId('507f191e810c19729de860ea'),
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'super_admin' as const,
    passwordHash: 'hashed_pw',
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as IUser;

  it('ensureSuperAdminProvisioned executes and terminates without circular recursion', async () => {
    vi.mocked(UserRepository.findByEmail).mockResolvedValue(mockSuperAdmin);

    await expect(AuthService.ensureSuperAdminProvisioned()).resolves.toBeUndefined();
  });

  it('provisions super admin if user does not exist', async () => {
    vi.mocked(UserRepository.findByEmail).mockResolvedValue(null);
    vi.mocked(UserRepository.create).mockResolvedValue(mockSuperAdmin);

    await AuthService.ensureSuperAdminProvisioned();

    expect(UserRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'admin@example.com',
        role: 'super_admin',
      })
    );
  });

  it('successfully logs in with valid credentials and returns user and token', async () => {
    vi.mocked(UserRepository.findByEmail).mockResolvedValue(mockSuperAdmin);
    vi.mocked(verifyPassword).mockResolvedValue(true);

    const result = await AuthService.login({
      email: 'admin@example.com',
      password: 'securePassword123',
    });

    expect(result.user.email).toBe('admin@example.com');
    expect(result.token).toBeDefined();
    expect(typeof result.token).toBe('string');
  });

  it('rejects login when password verification fails', async () => {
    vi.mocked(UserRepository.findByEmail).mockResolvedValue(mockSuperAdmin);
    vi.mocked(verifyPassword).mockResolvedValue(false);

    await expect(
      AuthService.login({
        email: 'admin@example.com',
        password: 'wrongPassword',
      })
    ).rejects.toThrow('Invalid email or password');
  });

  it('ensureSampleBusinessSeed executes safely and does not deadlock with ensureSuperAdminProvisioned', async () => {
    vi.mocked(UserRepository.findByEmail).mockResolvedValue(mockSuperAdmin);

    await expect(ensureSampleBusinessSeed()).resolves.toBeUndefined();
  });

  it('ensureSampleBusinessSeed deletes existing business and associated inquiries before re-seeding', async () => {
    const { Business } = await import('../models/Business');
    const { Inquiry } = await import('../models/Inquiry');
    const mockExistingId = new mongoose.Types.ObjectId();
    
    vi.mocked(UserRepository.findByEmail).mockResolvedValue(mockSuperAdmin);
    vi.mocked(Business.findOne).mockResolvedValue({ _id: mockExistingId, slug: 'sample-business-1' } as any);

    await expect(ensureSampleBusinessSeed()).resolves.toBeUndefined();

    expect(Inquiry.deleteMany).toHaveBeenCalledWith({ businessId: mockExistingId });
    expect(Business.deleteOne).toHaveBeenCalledWith({ _id: mockExistingId });
  });
});
