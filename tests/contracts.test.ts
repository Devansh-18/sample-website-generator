import { describe, it, expect } from 'vitest';
import { CreateBusinessInputSchema } from '../lib/contracts/business.contract';
import { MediaSignRequestSchema, MAX_MEDIA_SIZE_BYTES } from '../lib/contracts/media.contract';
import { LoginInputSchema, CreateAdminInputSchema } from '../lib/contracts/auth.contract';

describe('Shared Contracts Validation', () => {
  describe('Business Contract', () => {
    it('accepts valid business input', () => {
      const valid = { name: 'Apex Dentistry', slug: 'apex-dentistry' };
      const parsed = CreateBusinessInputSchema.parse(valid);
      expect(parsed.name).toBe('Apex Dentistry');
      expect(parsed.slug).toBe('apex-dentistry');
    });

    it('rejects uppercase or invalid slug characters', () => {
      expect(() =>
        CreateBusinessInputSchema.parse({ name: 'Apex', slug: 'Apex Dentistry!' })
      ).toThrow();
    });

    it('rejects short names', () => {
      expect(() =>
        CreateBusinessInputSchema.parse({ name: 'A', slug: 'valid-slug' })
      ).toThrow();
    });
  });

  describe('Media Contract', () => {
    it('accepts valid image upload signing requests', () => {
      const valid = {
        folder: 'businesses',
        filename: 'logo.png',
        fileType: 'image/png' as const,
        fileSize: 1024 * 500, // 500 KB
      };
      const parsed = MediaSignRequestSchema.parse(valid);
      expect(parsed.fileType).toBe('image/png');
    });

    it('rejects video MIME types strictly', () => {
      const video = {
        folder: 'businesses',
        filename: 'intro.mp4',
        fileType: 'video/mp4',
        fileSize: 1024 * 1024,
      };
      expect(() => MediaSignRequestSchema.parse(video)).toThrow();
    });

    it('rejects files larger than 5MB', () => {
      const oversized = {
        folder: 'businesses',
        filename: 'huge.jpg',
        fileType: 'image/jpeg' as const,
        fileSize: MAX_MEDIA_SIZE_BYTES + 1,
      };
      expect(() => MediaSignRequestSchema.parse(oversized)).toThrow();
    });
  });

  describe('Auth Contract', () => {
    it('validates correct login credentials', () => {
      const valid = { email: 'Admin@EXAMPLE.com ', password: 'secretPassword' };
      const parsed = LoginInputSchema.parse(valid);
      expect(parsed.email).toBe('admin@example.com');
    });

    it('rejects malformed email', () => {
      expect(() => LoginInputSchema.parse({ email: 'notanemail', password: 'pass' })).toThrow();
    });

    it('rejects passwords shorter than 8 chars for new admin creation', () => {
      expect(() =>
        CreateAdminInputSchema.parse({
          email: 'admin@test.com',
          name: 'Admin',
          password: 'short',
        })
      ).toThrow();
    });
  });
});

