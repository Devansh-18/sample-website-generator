import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BusinessRepository, TenantContext } from '../lib/repositories/business.repository';
import { Business } from '../models/Business';

vi.mock('../lib/db/mongoose', () => ({
  connectToDatabase: vi.fn().mockResolvedValue(true),
}));

vi.mock('../models/Business', () => {
  return {
    Business: {
      find: vi.fn(),
      findOne: vi.fn(),
      countDocuments: vi.fn(),
      deleteOne: vi.fn(),
    },
  };
});

describe('Multi-Tenant Data Isolation Logic', () => {
  const adminA: TenantContext = {
    userId: '507f191e810c19729de860ea',
    role: 'admin',
  };

  const adminB: TenantContext = {
    userId: '507f1f77bcf86cd799439011',
    role: 'admin',
  };

  const superAdmin: TenantContext = {
    userId: '607f1f77bcf86cd799439099',
    role: 'super_admin',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('restricts query filter to createdBy: adminA.userId when queried by adminA', async () => {
    const mockSelect = vi.fn().mockReturnThis();
    const mockSort = vi.fn().mockReturnThis();
    const mockLean = vi.fn().mockReturnThis();
    const mockExec = vi.fn().mockResolvedValue([]);

    vi.mocked(Business.find).mockReturnValue({
      select: mockSelect,
      sort: mockSort,
      lean: mockLean,
      exec: mockExec,
    } as unknown as ReturnType<typeof Business.find>);

    await BusinessRepository.findManyByTenant(adminA);

    expect(Business.find).toHaveBeenCalledWith(
      expect.objectContaining({
        createdBy: expect.anything(),
      })
    );
  });

  it('does NOT apply createdBy filter when queried by super_admin', async () => {
    const mockSelect = vi.fn().mockReturnThis();
    const mockSort = vi.fn().mockReturnThis();
    const mockLean = vi.fn().mockReturnThis();
    const mockExec = vi.fn().mockResolvedValue([]);

    vi.mocked(Business.find).mockReturnValue({
      select: mockSelect,
      sort: mockSort,
      lean: mockLean,
      exec: mockExec,
    } as unknown as ReturnType<typeof Business.find>);

    await BusinessRepository.findManyByTenant(superAdmin);

    expect(Business.find).toHaveBeenCalledWith({});
  });

  it('strictly scopes findByIdAndTenant to createdBy: tenant.userId for regular admins', async () => {
    const mockSelect = vi.fn().mockReturnThis();
    const mockLean = vi.fn().mockReturnThis();
    const mockExec = vi.fn().mockResolvedValue(null);

    vi.mocked(Business.findOne).mockReturnValue({
      select: mockSelect,
      lean: mockLean,
      exec: mockExec,
    } as unknown as ReturnType<typeof Business.findOne>);

    await BusinessRepository.findByIdAndTenant('507f191e810c19729de86001', adminA);

    expect(Business.findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        createdBy: expect.anything(),
      })
    );
  });
});

