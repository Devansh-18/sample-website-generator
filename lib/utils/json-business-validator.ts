import {
  CreateBusinessInputSchema,
  CreateBusinessInput,
  HomeContentSchema,
  HomeContent,
  AboutContentSchema,
  AboutContent,
  BusinessCatalogSchema,
  BusinessCatalog,
} from '@/lib/contracts/business.contract';
import { z } from 'zod';

export interface SectionErrors {
  business: string[];
  home: string[];
  about: string[];
  catalog: string[];
}

export interface ValidatedBusinessPackage {
  business: CreateBusinessInput;
  home: HomeContent;
  about: AboutContent;
  catalog: BusinessCatalog;
}

export interface JsonValidationResult {
  isValid: boolean;
  data?: ValidatedBusinessPackage;
  errors: SectionErrors;
  syntaxError?: string;
}

function formatIssues(issues: z.ZodIssue[]): string[] {
  return issues.map((issue) => {
    const pathStr = issue.path.join('.');
    return pathStr ? `${pathStr}: ${issue.message}` : issue.message;
  });
}

export function cleanJsonString(raw: string): string {
  let cleaned = raw.trim();
  // Strip markdown code fences if pasted like ```json ... ```
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\n?/, '').replace(/\n?```$/, '').trim();
  }
  return cleaned;
}

/**
 * Strips empty/blank image URLs ("" or whitespace) so they are not saved into MongoDB.
 * This triggers fallback image resolvers to load Unsplash photography instead.
 */
function cleanEmptyImageStrings<T>(data: T): T {
  if (!data || typeof data !== 'object') return data;
  const clone = JSON.parse(JSON.stringify(data));

  const sanitize = (node: Record<string, unknown>) => {
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (typeof val === 'string' && (key.toLowerCase().includes('url') || key.toLowerCase().includes('image'))) {
        if (!val.trim()) {
          delete node[key];
        } else {
          node[key] = val.trim();
        }
      } else if (val && typeof val === 'object' && !Array.isArray(val)) {
        sanitize(val as Record<string, unknown>);
      } else if (Array.isArray(val)) {
        val.forEach((item) => {
          if (item && typeof item === 'object') {
            sanitize(item as Record<string, unknown>);
          }
        });
      }
    }
  };

  sanitize(clone as Record<string, unknown>);
  return clone;
}

export function validateBusinessJson(rawJson: string): JsonValidationResult {
  const errors: SectionErrors = {
    business: [],
    home: [],
    about: [],
    catalog: [],
  };

  const cleaned = cleanJsonString(rawJson);
  if (!cleaned) {
    return {
      isValid: false,
      syntaxError: 'JSON content cannot be empty.',
      errors,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON format';
    return {
      isValid: false,
      syntaxError: `JSON Syntax Error: ${msg}`,
      errors,
    };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {
      isValid: false,
      syntaxError: 'Root JSON must be an object containing business, home, about, and catalog data.',
      errors,
    };
  }

  const root = cleanEmptyImageStrings(parsed as Record<string, unknown>);

  // 1. Separate 4 parts
  // Business section can be nested under root.business or at root level
  const rawBusiness = (root.business && typeof root.business === 'object' && !Array.isArray(root.business))
    ? (root.business as Record<string, unknown>)
    : root;

  // Auto-derive fallback slug from name if slug is not explicitly provided
  let computedSlug = rawBusiness.slug;
  if (!computedSlug && typeof rawBusiness.name === 'string') {
    computedSlug = rawBusiness.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  const businessPayload = {
    name: typeof rawBusiness.name === 'string' ? rawBusiness.name.trim() : rawBusiness.name,
    slug: typeof computedSlug === 'string' ? computedSlug.toLowerCase().trim() : computedSlug,
    businessType: rawBusiness.businessType,
    tagline: rawBusiness.tagline,
    category: rawBusiness.category ?? 'General Business',
    logoUrl: typeof rawBusiness.logoUrl === 'string' && rawBusiness.logoUrl.trim() ? rawBusiness.logoUrl.trim() : undefined,
    contact: rawBusiness.contact ?? {},
  };

  const rawHome = root.home;
  const rawAbout = root.about;
  const rawCatalog = root.catalog ?? { categories: [], items: [] };

  // 2. Validate Stage 1: Business Identity & Contact
  const businessValidation = CreateBusinessInputSchema.safeParse(businessPayload);
  if (!businessValidation.success) {
    errors.business = formatIssues(businessValidation.error.issues);
  }

  // 3. Validate Stage 2: Home Content
  if (!rawHome || typeof rawHome !== 'object') {
    errors.home.push('home: Missing required home page content object.');
  } else {
    const homeValidation = HomeContentSchema.safeParse(rawHome);
    if (!homeValidation.success) {
      errors.home = formatIssues(homeValidation.error.issues);
    }
  }

  // 4. Validate Stage 3: About Content
  if (!rawAbout || typeof rawAbout !== 'object') {
    errors.about.push('about: Missing required about page content object.');
  } else {
    const aboutValidation = AboutContentSchema.safeParse(rawAbout);
    if (!aboutValidation.success) {
      errors.about = formatIssues(aboutValidation.error.issues);
    }
  }

  // 5. Validate Stage 4: Catalog Content
  const catalogValidation = BusinessCatalogSchema.safeParse(rawCatalog);
  if (!catalogValidation.success) {
    errors.catalog = formatIssues(catalogValidation.error.issues);
  }

  // Check if any stage has errors
  const hasErrors =
    errors.business.length > 0 ||
    errors.home.length > 0 ||
    errors.about.length > 0 ||
    errors.catalog.length > 0;

  if (hasErrors) {
    return {
      isValid: false,
      errors,
    };
  }

  return {
    isValid: true,
    data: {
      business: businessValidation.data!,
      home: (rawHome as HomeContent),
      about: (rawAbout as AboutContent),
      catalog: catalogValidation.data!,
    },
    errors,
  };
}
