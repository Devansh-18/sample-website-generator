import { z } from 'zod';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
] as const;

export const MAX_MEDIA_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const MediaMimeTypeSchema = z.enum(ALLOWED_IMAGE_MIME_TYPES, {
  message: 'Only image files (JPEG, PNG, WebP, SVG) are allowed. Videos and other formats are strictly prohibited.',
});

export const MediaSignRequestSchema = z.object({
  folder: z.string().default('businesses'),
  filename: z.string().min(1, 'Filename is required'),
  fileType: MediaMimeTypeSchema,
  fileSize: z.number().max(MAX_MEDIA_SIZE_BYTES, 'File size must not exceed 5MB'),
});
export type MediaSignRequest = z.infer<typeof MediaSignRequestSchema>;

export const MediaSignResponseSchema = z.object({
  signature: z.string(),
  timestamp: z.number(),
  apiKey: z.string(),
  cloudName: z.string(),
  folder: z.string(),
});
export type MediaSignResponse = z.infer<typeof MediaSignResponseSchema>;

export const CreateMediaInputSchema = z.object({
  publicId: z.string().min(1, 'publicId is required'),
  provider: z.literal('cloudinary').default('cloudinary'),
  url: z.string().url('Valid URL is required'),
  secureUrl: z.string().url('Valid secure URL is required'),
  format: z.string().min(1, 'format is required'),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  bytes: z.number().int().positive().max(MAX_MEDIA_SIZE_BYTES, 'File size exceeds 5MB limit'),
  alt: z.string().max(200).optional(),
  businessTypes: z.array(z.string()).default([]),
});
export type CreateMediaInput = z.infer<typeof CreateMediaInputSchema>;

export const MediaOutputSchema = z.object({
  id: z.string(),
  publicId: z.string(),
  provider: z.string(),
  url: z.string(),
  secureUrl: z.string(),
  format: z.string(),
  width: z.number().optional(),
  height: z.number().optional(),
  bytes: z.number(),
  alt: z.string().optional(),
  businessTypes: z.array(z.string()).default([]),
  uploadedBy: z.string(),
  createdAt: z.string().or(z.date()),
});
export type MediaOutput = z.infer<typeof MediaOutputSchema>;
