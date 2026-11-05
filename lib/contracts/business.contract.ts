import { z } from 'zod';

export const SlugSchema = z
  .string()
  .min(2, 'Slug must be at least 2 characters')
  .max(60, 'Slug must be under 60 characters')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens (e.g. "sample-business-1")')
  .trim();

export const BusinessContentSchema = z.object({
  identity: z.object({
    tagline: z.string().optional(),
    category: z.string().default('General Business'),
    logoUrl: z.string().optional(),
  }).optional(),

  contact: z.object({
    email: z.string().email().optional(),
    phone: z.string().optional(),
    whatsapp: z.string().optional(),
    address: z.object({
      street: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      zip: z.string().optional(),
      country: z.string().optional(),
    }).optional(),
    hours: z.array(z.object({
      day: z.string(),
      open: z.string(),
      close: z.string(),
      isClosed: z.boolean().default(false),
    })).optional(),
    socials: z.array(z.object({
      platform: z.string(),
      url: z.string(),
    })).optional(),
  }).optional(),

  home: z.object({
    hero: z.object({
      badgeText: z.string().optional(),
      headline: z.string(),
      subheadline: z.string(),
      primaryCta: z.object({
        label: z.string(),
        href: z.string(),
      }),
      secondaryCta: z.object({
        label: z.string(),
        href: z.string(),
      }).optional(),
      mediaUrl: z.string().optional(),
    }),

    socialProof: z.object({
      headline: z.string().optional(),
      metrics: z.array(z.object({
        metric: z.string(),
        label: z.string(),
        suffix: z.string().optional(),
      })),
    }).optional(),

    features: z.object({
      sectionTitle: z.string(),
      sectionSubtitle: z.string().optional(),
      items: z.array(z.object({
        title: z.string(),
        description: z.string(),
        tag: z.string().optional(),
        iconName: z.string().optional(),
      })),
    }),

    spotlight: z.object({
      title: z.string(),
      description: z.string(),
      highlights: z.array(z.object({
        label: z.string(),
        value: z.string(),
      })),
      cta: z.object({
        label: z.string(),
        href: z.string(),
      }).optional(),
      mediaUrl: z.string().optional(),
    }).optional(),

    process: z.object({
      sectionTitle: z.string(),
      sectionSubtitle: z.string().optional(),
      steps: z.array(z.object({
        stepNumber: z.number(),
        title: z.string(),
        description: z.string(),
      })),
    }).optional(),

    testimonials: z.object({
      sectionTitle: z.string(),
      sectionSubtitle: z.string().optional(),
      items: z.array(z.object({
        authorName: z.string(),
        roleOrCompany: z.string(),
        rating: z.number().min(1).max(5),
        quote: z.string(),
        avatarUrl: z.string().optional(),
      })),
    }).optional(),

    ctaBanner: z.object({
      headline: z.string(),
      subheadline: z.string(),
      primaryCta: z.object({
        label: z.string(),
        href: z.string(),
      }),
    }).optional(),
  }).optional(),

  about: z.object({
    hero: z.object({
      headline: z.string(),
      missionStatement: z.string(),
    }),
    values: z.object({
      sectionTitle: z.string().optional(),
      pillars: z.array(z.object({
        title: z.string(),
        description: z.string(),
        iconName: z.string().optional(),
      })),
    }).optional(),
    impactStats: z.object({
      stats: z.array(z.object({
        value: z.string(),
        label: z.string(),
        description: z.string().optional(),
      })),
    }).optional(),
    team: z.object({
      sectionTitle: z.string().optional(),
      sectionSubtitle: z.string().optional(),
      members: z.array(z.object({
        name: z.string(),
        role: z.string(),
        bio: z.string(),
        avatarUrl: z.string().optional(),
      })),
    }).optional(),
  }).optional(),

  contactPage: z.object({
    headline: z.string(),
    subheadline: z.string(),
    directChannelsHeadline: z.string().optional(),
    inquiryButtonLabel: z.string().optional(),
  }).optional(),
});

export type BusinessContent = z.infer<typeof BusinessContentSchema>;
export type BusinessContact = NonNullable<BusinessContent['contact']>;

export const CreateBusinessInputSchema = z.object({
  name: z.string().min(2, 'Business name must be at least 2 characters').max(100, 'Business name too long').trim(),
  slug: SlugSchema,
  businessType: z.string().optional(),
  content: BusinessContentSchema.optional(),
});
export type CreateBusinessInput = z.infer<typeof CreateBusinessInputSchema>;

export const UpdateBusinessInputSchema = CreateBusinessInputSchema.partial();
export type UpdateBusinessInput = z.infer<typeof UpdateBusinessInputSchema>;

export const BusinessOutputSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  businessType: z.string().optional(),
  createdBy: z.string(),
  content: BusinessContentSchema.optional(),
  createdAt: z.string().or(z.date()),
  updatedAt: z.string().or(z.date()),
});
export type BusinessOutput = z.infer<typeof BusinessOutputSchema>;
