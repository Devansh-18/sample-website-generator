import { describe, it, expect } from 'vitest';
import { validateEnv, envSchema } from '../lib/config/env';

describe('Environment Configuration Validator', () => {
  const validEnv = {
    MONGODB_URI: 'mongodb://localhost:27017/test_db',
    JWT_SECRET: 'a_very_long_secret_key_at_least_32_characters_123',
    JWT_EXPIRES_IN: '7d',
    SUPER_ADMIN_EMAIL: 'admin@example.com',
    SUPER_ADMIN_PASSWORD: 'securePassword123',
    SUPER_ADMIN_NAME: 'Admin User',
    CLOUDINARY_CLOUD_NAME: 'my_cloud',
    CLOUDINARY_API_KEY: '1234567890',
    CLOUDINARY_API_SECRET: 'abcdefghij',
    NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
    NODE_ENV: 'test',
  };

  it('successfully validates a complete and correct environment configuration', () => {
    const result = validateEnv(validEnv);
    expect(result.MONGODB_URI).toBe(validEnv.MONGODB_URI);
    expect(result.JWT_SECRET).toBe(validEnv.JWT_SECRET);
    expect(result.SUPER_ADMIN_EMAIL).toBe(validEnv.SUPER_ADMIN_EMAIL);
    expect(result.CLOUDINARY_CLOUD_NAME).toBe(validEnv.CLOUDINARY_CLOUD_NAME);
  });

  it('throws an informative error if MONGODB_URI is missing', () => {
    const invalid = { ...validEnv, MONGODB_URI: '' };
    expect(() => validateEnv(invalid)).toThrowError(/MONGODB_URI is required/);
  });

  it('throws an error if JWT_SECRET is shorter than 32 characters', () => {
    const invalid = { ...validEnv, JWT_SECRET: 'short_key' };
    expect(() => validateEnv(invalid)).toThrowError(/at least 32 characters/);
  });

  it('throws an error if SUPER_ADMIN_EMAIL is not a valid email', () => {
    const invalid = { ...validEnv, SUPER_ADMIN_EMAIL: 'invalid-email-address' };
    expect(() => validateEnv(invalid)).toThrowError(/Invalid SUPER_ADMIN_EMAIL/);
  });

  it('throws an error if SUPER_ADMIN_PASSWORD is too short', () => {
    const invalid = { ...validEnv, SUPER_ADMIN_PASSWORD: '123' };
    expect(() => validateEnv(invalid)).toThrowError(/at least 8 characters/);
  });

  it('throws an error if Cloudinary credentials are missing', () => {
    const invalid = { ...validEnv, CLOUDINARY_API_KEY: '' };
    expect(() => validateEnv(invalid)).toThrowError(/CLOUDINARY_API_KEY is required/);
  });
});

