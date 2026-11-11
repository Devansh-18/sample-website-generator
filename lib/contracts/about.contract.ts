import { z } from 'zod';

export const PillarItemSchema = z.object({
  title: z.string().min(1, 'Pillar title is required'),
  description: z.string().min(1, 'Pillar description is required'),
  iconName: z.string().optional(),
});
export type PillarItem = z.infer<typeof PillarItemSchema>;

export const ImpactStatItemSchema = z.object({
  value: z.string().min(1, 'Impact stat value is required'),
  label: z.string().min(1, 'Impact stat label is required'),
  description: z.string().optional(),
});
export type ImpactStatItem = z.infer<typeof ImpactStatItemSchema>;

export const TeamMemberItemSchema = z.object({
  name: z.string().min(1, 'Member name is required'),
  role: z.string().min(1, 'Role is required'),
  bio: z.string().min(1, 'Bio is required'),
  avatarUrl: z.string().optional(),
});
export type TeamMemberItem = z.infer<typeof TeamMemberItemSchema>;

export const AboutHeroSectionSchema = z.object({
  headline: z.string().min(1, 'About headline is required'),
  missionStatement: z.string().min(1, 'Mission statement is required'),
});
export type AboutHeroSection = z.infer<typeof AboutHeroSectionSchema>;

export const ValuesSectionSchema = z.object({
  sectionTitle: z.string().optional(),
  pillars: z.array(PillarItemSchema).default([]),
});
export type ValuesSection = z.infer<typeof ValuesSectionSchema>;

export const ImpactStatsSectionSchema = z.object({
  stats: z.array(ImpactStatItemSchema).default([]),
});
export type ImpactStatsSection = z.infer<typeof ImpactStatsSectionSchema>;

export const TeamSectionSchema = z.object({
  sectionTitle: z.string().optional(),
  sectionSubtitle: z.string().optional(),
  members: z.array(TeamMemberItemSchema).default([]),
});
export type TeamSection = z.infer<typeof TeamSectionSchema>;

export const AboutContentSchema = z.object({
  hero: AboutHeroSectionSchema,
  values: ValuesSectionSchema.optional(),
  impactStats: ImpactStatsSectionSchema.optional(),
  team: TeamSectionSchema.optional(),
});
export type BusinessAbout = z.infer<typeof AboutContentSchema>;
export type AboutContent = BusinessAbout;

