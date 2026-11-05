import { describe, it, expect } from 'vitest';
import { CreateInquiryInputSchema } from '../lib/contracts/inquiry.contract';

describe('Inquiry Contract Validation', () => {
  it('validates a complete, correct customer inquiry with required phone', () => {
    const valid = {
      businessSlug: 'sample-business-1',
      name: 'Sarah Connor',
      email: 'Sarah@Cyberdyne.com ',
      phone: '+91 98765 43210',
      message: 'We are seeking architectural consultation for our new technology campus.',
    };

    const parsed = CreateInquiryInputSchema.parse(valid);
    expect(parsed.businessSlug).toBe('sample-business-1');
    expect(parsed.name).toBe('Sarah Connor');
    expect(parsed.email).toBe('sarah@cyberdyne.com');
    expect(parsed.phone).toBe('+91 98765 43210');
  });

  it('rejects an inquiry when phone number is missing', () => {
    const missingPhone = {
      businessSlug: 'sample-business-1',
      name: 'Sarah Connor',
      email: 'sarah@cyberdyne.com',
      message: 'We are seeking architectural consultation for our new technology campus.',
    };

    expect(() => CreateInquiryInputSchema.parse(missingPhone)).toThrow();
  });

  it('rejects an invalid email format', () => {
    const invalid = {
      businessSlug: 'sample-business-1',
      name: 'Sarah Connor',
      email: 'notanemail',
      phone: '+91 98765 43210',
      message: 'We are seeking architectural consultation for our new technology campus.',
    };

    expect(() => CreateInquiryInputSchema.parse(invalid)).toThrow();
  });

  it('rejects a message that is too short', () => {
    const invalid = {
      businessSlug: 'sample-business-1',
      name: 'Sarah Connor',
      email: 'sarah@example.com',
      phone: '+91 98765 43210',
      message: 'Hi',
    };

    expect(() => CreateInquiryInputSchema.parse(invalid)).toThrow();
  });
});
