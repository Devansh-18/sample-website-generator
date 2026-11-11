import { z } from 'zod';
import { BusinessOutputSchema } from './business.contract';
import { HomeContentSchema } from './home.contract';
import { AboutContentSchema } from './about.contract';
import { BusinessCatalogSchema } from './catalog.contract';

/* =========================================================================
   Concrete Page Data View Contracts
   Strictly typed to represent the exact payload required for each page view.
   ========================================================================= */

export const HomePageDataSchema = z.object({
  business: BusinessOutputSchema,
  home: HomeContentSchema,
});
export type HomePageData = z.infer<typeof HomePageDataSchema>;

export const AboutPageDataSchema = z.object({
  business: BusinessOutputSchema,
  about: AboutContentSchema,
});
export type AboutPageData = z.infer<typeof AboutPageDataSchema>;

export const CatalogPageDataSchema = z.object({
  business: BusinessOutputSchema,
  catalog: BusinessCatalogSchema,
});
export type CatalogPageData = z.infer<typeof CatalogPageDataSchema>;

export const ContactPageDataSchema = z.object({
  business: BusinessOutputSchema,
});
export type ContactPageData = z.infer<typeof ContactPageDataSchema>;

