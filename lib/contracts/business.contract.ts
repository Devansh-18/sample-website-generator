import { z } from 'zod';
import { ContactInfoSchema, IdentitySchema } from './contact.contract';

// Re-export domain-specific contracts for convenience
export * from './contact.contract';
export * from './home.contract';
export * from './about.contract';
export * from './catalog.contract';

/* =========================================================================
   Master Business Slug Contract
   ========================================================================= */

export const SlugSchema = z
  .string()
  .min(2, 'Slug must be at least 2 characters')
  .max(60, 'Slug must be under 60 characters')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens (e.g. "sample-business-1")')
  .trim();

/* =========================================================================
   Business Input & Output Contracts (Lean & Self-Contained)
   Stores core identity and contact info. Page body content & catalogs are
   stored in their own dedicated collections.
   ========================================================================= */

export const CreateBusinessInputSchema = z.object({
  name: z.string().min(2, 'Business name must be at least 2 characters').max(100, 'Business name too long').trim(),
  slug: SlugSchema,
  businessType: z.string().optional(),
  tagline: z.string().optional(),
  category: z.string().default('General Business'),
  logoUrl: z.string().optional(),
  contact: ContactInfoSchema.optional(),
});
export type CreateBusinessInput = z.infer<typeof CreateBusinessInputSchema>;

export const UpdateBusinessInputSchema = CreateBusinessInputSchema.partial();
export type UpdateBusinessInput = z.infer<typeof UpdateBusinessInputSchema>;

export const BusinessOutputSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  businessType: z.string().optional(),
  tagline: z.string().optional(),
  category: z.string().default('General Business'),
  logoUrl: z.string().optional(),
  contact: ContactInfoSchema.default({}),
  createdBy: z.string(),
  createdAt: z.string().or(z.date()),
  updatedAt: z.string().or(z.date()),
});
export type BusinessOutput = z.infer<typeof BusinessOutputSchema>;
