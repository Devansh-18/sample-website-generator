import { z } from 'zod';

export const CtaLinkSchema = z.object({
  label: z.string().min(1, 'CTA label is required'),
  href: z.string().min(1, 'CTA destination is required'),
});
export type CtaLink = z.infer<typeof CtaLinkSchema>;

export const StatMetricItemSchema = z.object({
  metric: z.string().min(1, 'Metric is required'),
  label: z.string().min(1, 'Metric label is required'),
  suffix: z.string().optional(),
});
export type StatMetricItem = z.infer<typeof StatMetricItemSchema>;

export const FeatureItemSchema = z.object({
  title: z.string().min(1, 'Feature title is required'),
  description: z.string().min(1, 'Feature description is required'),
  tag: z.string().optional(),
  iconName: z.string().optional(),
  price: z.string().optional(),
  imageUrl: z.string().optional(),
});
export type FeatureItem = z.infer<typeof FeatureItemSchema>;

export const ProcessStepItemSchema = z.object({
  stepNumber: z.number().int().positive(),
  title: z.string().min(1, 'Step title is required'),
  description: z.string().min(1, 'Step description is required'),
});
export type ProcessStepItem = z.infer<typeof ProcessStepItemSchema>;

export const TestimonialItemSchema = z.object({
  authorName: z.string().min(1, 'Author name is required'),
  roleOrCompany: z.string().min(1, 'Role or company is required'),
  rating: z.number().min(1).max(5),
  quote: z.string().min(1, 'Quote is required'),
  avatarUrl: z.string().optional(),
});
export type TestimonialItem = z.infer<typeof TestimonialItemSchema>;

export const HeroSectionSchema = z.object({
  badgeText: z.string().optional(),
  headline: z.string().min(1, 'Hero headline is required'),
  subheadline: z.string().min(1, 'Hero subheadline is required'),
  primaryCta: CtaLinkSchema,
  secondaryCta: CtaLinkSchema.optional(),
  mediaUrl: z.string().optional(),
});
export type HeroSection = z.infer<typeof HeroSectionSchema>;

export const SocialProofSectionSchema = z.object({
  headline: z.string().optional(),
  metrics: z.array(StatMetricItemSchema).default([]),
});
export type SocialProofSection = z.infer<typeof SocialProofSectionSchema>;

export const FeaturesSectionSchema = z.object({
  sectionTitle: z.string().min(1, 'Features title is required'),
  sectionSubtitle: z.string().optional(),
  items: z.array(FeatureItemSchema).min(1, 'At least one feature is required'),
});
export type FeaturesSection = z.infer<typeof FeaturesSectionSchema>;

export const SpotlightHighlightSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});
export type SpotlightHighlight = z.infer<typeof SpotlightHighlightSchema>;

export const SpotlightSectionSchema = z.object({
  title: z.string().min(1, 'Spotlight title is required'),
  description: z.string().min(1, 'Spotlight description is required'),
  highlights: z.array(SpotlightHighlightSchema).default([]),
  cta: CtaLinkSchema.optional(),
  mediaUrl: z.string().optional(),
});
export type SpotlightSection = z.infer<typeof SpotlightSectionSchema>;

export const ProcessSectionSchema = z.object({
  sectionTitle: z.string().min(1, 'Process title is required'),
  sectionSubtitle: z.string().optional(),
  steps: z.array(ProcessStepItemSchema).default([]),
});
export type ProcessSection = z.infer<typeof ProcessSectionSchema>;

export const TestimonialsSectionSchema = z.object({
  sectionTitle: z.string().min(1, 'Testimonials title is required'),
  sectionSubtitle: z.string().optional(),
  items: z.array(TestimonialItemSchema).default([]),
});
export type TestimonialsSection = z.infer<typeof TestimonialsSectionSchema>;

export const CtaBannerSectionSchema = z.object({
  headline: z.string().min(1, 'CTA headline is required'),
  subheadline: z.string().min(1, 'CTA subheadline is required'),
  primaryCta: CtaLinkSchema,
});
export type CtaBannerSection = z.infer<typeof CtaBannerSectionSchema>;

export const HomeContentSchema = z.object({
  hero: HeroSectionSchema,
  socialProof: SocialProofSectionSchema.optional(),
  features: FeaturesSectionSchema,
  spotlight: SpotlightSectionSchema.optional(),
  process: ProcessSectionSchema.optional(),
  testimonials: TestimonialsSectionSchema.optional(),
  ctaBanner: CtaBannerSectionSchema.optional(),
});
export type BusinessHome = z.infer<typeof HomeContentSchema>;
export type HomeContent = BusinessHome;

