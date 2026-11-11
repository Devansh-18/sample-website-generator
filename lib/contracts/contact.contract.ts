import { z } from 'zod';

export const AddressSchema = z.object({
  street: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  country: z.string().optional(),
});
export type BusinessAddress = z.infer<typeof AddressSchema>;

export const BusinessHourSchema = z.object({
  day: z.string(),
  open: z.string(),
  close: z.string(),
  isClosed: z.boolean().default(false),
});
export type BusinessHour = z.infer<typeof BusinessHourSchema>;

export const SocialLinkSchema = z.object({
  platform: z.string(),
  url: z.string(),
});
export type BusinessSocial = z.infer<typeof SocialLinkSchema>;

export const ContactInfoSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  address: AddressSchema.optional(),
  hours: z.array(BusinessHourSchema).optional(),
  socials: z.array(SocialLinkSchema).optional(),
});
export type BusinessContact = z.infer<typeof ContactInfoSchema>;
export type ContactInfo = BusinessContact;

export const IdentitySchema = z.object({
  tagline: z.string().optional(),
  category: z.string().default('General Business'),
  logoUrl: z.string().optional(),
});
export type BusinessIdentity = z.infer<typeof IdentitySchema>;

