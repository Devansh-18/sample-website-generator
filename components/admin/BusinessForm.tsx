'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MediaUploader } from './MediaUploader';
import { CatalogManager } from './CatalogManager';
import {
  BusinessOutput,
  HomeContent,
  AboutContent,
  BusinessCatalog,
  CreateBusinessInputSchema,
  HomeContentSchema,
  AboutContentSchema,
  BusinessCatalogSchema,
} from '@/lib/contracts/business.contract';
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Save,
  ExternalLink,
  Plus,
  Trash2,
  Building2,
  Home as HomeIcon,
  Info as InfoIcon,
  BookOpen,
  FileCode2,
} from 'lucide-react';
import { encodeUiHash, DEFAULT_UI_INDICES } from '@/lib/ui-hash';

const ICON_OPTIONS = [
  'Building2',
  'Sparkles',
  'Layers',
  'ShieldCheck',
  'CheckCircle2',
  'Award',
] as const;

type SocialLinkItem = NonNullable<NonNullable<BusinessOutput['contact']>['socials']>[number];
type MetricItem = NonNullable<NonNullable<HomeContent['socialProof']>['metrics']>[number];
type FeatureItem = HomeContent['features']['items'][number];
type SpotlightHighlight = NonNullable<NonNullable<HomeContent['spotlight']>['highlights']>[number];
type ProcessStepItem = NonNullable<NonNullable<HomeContent['process']>['steps']>[number];
type TestimonialItem = NonNullable<NonNullable<HomeContent['testimonials']>['items']>[number];
type PillarItem = NonNullable<NonNullable<AboutContent['values']>['pillars']>[number];
type ImpactStatItem = NonNullable<NonNullable<AboutContent['impactStats']>['stats']>[number];
type TeamMemberItem = NonNullable<NonNullable<AboutContent['team']>['members']>[number];

function updateItemAt<T>(items: T[], index: number, patch: Partial<T>): T[] {
  return items.map((item, idx) => (idx === index ? { ...item, ...patch } : item));
}

function formatZodError(
  issues: Array<{ path: PropertyKey[]; message: string }> | undefined,
  fallback: string
): string {
  const first = issues?.[0];
  if (!first) return fallback;
  const path = first.path.map(String).join('.');
  return path ? `${path}: ${first.message}` : first.message;
}

interface BusinessFormProps {
  initialBusiness?: BusinessOutput | null;
  initialHome?: HomeContent | null;
  initialAbout?: AboutContent | null;
  initialCatalog?: BusinessCatalog | null;
}

export function BusinessForm({
  initialBusiness,
  initialHome,
  initialAbout,
  initialCatalog,
}: BusinessFormProps) {
  const router = useRouter();

  // Active step: 1 (Business), 2 (Home), 3 (About), 4 (Catalog)
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [businessId, setBusinessId] = useState<string | null>(initialBusiness?.id || null);

  // Status feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Business Types state
  const [availableTypes, setAvailableTypes] = useState<{ id: string; name: string }[]>([]);
  const [newTypeName, setNewTypeName] = useState('');
  const [isAddingType, setIsAddingType] = useState(false);

  /* =========================================================================
     STEP 1: Business Identity & Contact Info State
     ========================================================================= */
  const [name, setName] = useState(initialBusiness?.name || '');
  const [slug, setSlug] = useState(initialBusiness?.slug || '');
  const [businessType, setBusinessType] = useState(initialBusiness?.businessType || '');
  const [tagline, setTagline] = useState(initialBusiness?.tagline || '');
  const [category, setCategory] = useState(initialBusiness?.category || 'General Business');
  const [logoUrl, setLogoUrl] = useState(initialBusiness?.logoUrl || '');

  // Contact Info
  const [email, setEmail] = useState(initialBusiness?.contact?.email || '');
  const [phone, setPhone] = useState(initialBusiness?.contact?.phone || '');
  const [whatsapp, setWhatsapp] = useState(initialBusiness?.contact?.whatsapp || '');
  const [street, setStreet] = useState(initialBusiness?.contact?.address?.street || '');
  const [city, setCity] = useState(initialBusiness?.contact?.address?.city || '');
  const [state, setState] = useState(initialBusiness?.contact?.address?.state || '');
  const [zip, setZip] = useState(initialBusiness?.contact?.address?.zip || '');
  const [country, setCountry] = useState(initialBusiness?.contact?.address?.country || 'United States');

  const [hours, setHours] = useState(
    initialBusiness?.contact?.hours?.length
      ? initialBusiness.contact.hours
      : [
          { day: 'Monday - Friday', open: '9:00 AM', close: '6:00 PM', isClosed: false },
          { day: 'Saturday', open: '10:00 AM', close: '2:00 PM', isClosed: false },
          { day: 'Sunday', open: 'Closed', close: 'Closed', isClosed: true },
        ]
  );

  const [socials, setSocials] = useState<SocialLinkItem[]>(
    initialBusiness
      ? initialBusiness.contact?.socials || []
      : [
          { platform: 'LinkedIn', url: '' },
          { platform: 'Instagram', url: '' },
        ]
  );

  /* =========================================================================
     STEP 2: Home Page Content State
     ========================================================================= */
  const [heroHeadline, setHeroHeadline] = useState(initialHome?.hero?.headline || '');
  const [heroSubheadline, setHeroSubheadline] = useState(initialHome?.hero?.subheadline || '');
  const [heroBadgeText, setHeroBadgeText] = useState(initialHome?.hero?.badgeText || '');
  const [heroPrimaryCtaLabel, setHeroPrimaryCtaLabel] = useState(initialHome?.hero?.primaryCta?.label || 'Explore Details');
  const [heroPrimaryCtaHref, setHeroPrimaryCtaHref] = useState(initialHome?.hero?.primaryCta?.href || '#features');
  const [heroSecondaryCtaLabel, setHeroSecondaryCtaLabel] = useState(initialHome?.hero?.secondaryCta?.label || '');
  const [heroSecondaryCtaHref, setHeroSecondaryCtaHref] = useState(initialHome?.hero?.secondaryCta?.href || '');
  const [heroMediaUrl, setHeroMediaUrl] = useState(initialHome?.hero?.mediaUrl || '');

  // Social Proof
  const [socialProofHeadline, setSocialProofHeadline] = useState(initialHome?.socialProof?.headline || '');
  const [metrics, setMetrics] = useState<MetricItem[]>(
    initialHome
      ? initialHome.socialProof?.metrics || []
      : [
          { metric: '10+', label: 'Years Experience', suffix: '' },
          { metric: '99%', label: 'Client Satisfaction', suffix: '' },
        ]
  );

  // Features
  const [featuresSectionTitle, setFeaturesSectionTitle] = useState(initialHome?.features?.sectionTitle || 'Our Core Capabilities');
  const [featuresSectionSubtitle, setFeaturesSectionSubtitle] = useState(initialHome?.features?.sectionSubtitle || '');
  const [featuresItems, setFeaturesItems] = useState<FeatureItem[]>(
    initialHome
      ? initialHome.features?.items || []
      : [
          {
            title: 'Precision Craftsmanship',
            description: 'Uncompromising attention to detail and enduring design.',
            tag: 'Core',
            iconName: 'Sparkles',
            price: '',
            imageUrl: '',
          },
        ]
  );

  // Spotlight
  const [spotlightTitle, setSpotlightTitle] = useState(initialHome?.spotlight?.title || '');
  const [spotlightDescription, setSpotlightDescription] = useState(initialHome?.spotlight?.description || '');
  const [spotlightHighlights, setSpotlightHighlights] = useState<SpotlightHighlight[]>(
    initialHome?.spotlight?.highlights || []
  );
  const [spotlightMediaUrl, setSpotlightMediaUrl] = useState(initialHome?.spotlight?.mediaUrl || '');
  const [spotlightCtaLabel, setSpotlightCtaLabel] = useState(initialHome?.spotlight?.cta?.label || '');
  const [spotlightCtaHref, setSpotlightCtaHref] = useState(initialHome?.spotlight?.cta?.href || '');

  // Process Steps
  const [processSectionTitle, setProcessSectionTitle] = useState(
    initialHome ? initialHome.process?.sectionTitle || '' : 'Our Proven Methodology'
  );
  const [processSectionSubtitle, setProcessSectionSubtitle] = useState(initialHome?.process?.sectionSubtitle || '');
  const [processSteps, setProcessSteps] = useState<ProcessStepItem[]>(
    initialHome
      ? initialHome.process?.steps || []
      : [
          { stepNumber: 1, title: 'Discovery & Vision', description: 'Aligning on goals, scope, and strategic objectives.' },
          { stepNumber: 2, title: 'Design & Execution', description: 'Iterative refinement and precision implementation.' },
          { stepNumber: 3, title: 'Delivery & Ongoing Care', description: 'Final commissioning and dedicated lifecycle stewardship.' },
        ]
  );

  // Testimonials
  const [testimonialsSectionTitle, setTestimonialsSectionTitle] = useState(
    initialHome ? initialHome.testimonials?.sectionTitle || '' : 'Voices of Trust'
  );
  const [testimonialsSectionSubtitle, setTestimonialsSectionSubtitle] = useState(
    initialHome?.testimonials?.sectionSubtitle || ''
  );
  const [testimonialsItems, setTestimonialsItems] = useState<TestimonialItem[]>(
    initialHome
      ? initialHome.testimonials?.items || []
      : [
          {
            authorName: 'Alex Morgan',
            roleOrCompany: 'Managing Principal',
            rating: 5,
            quote: 'Working together transformed our vision into an iconic environment.',
            avatarUrl: '',
          },
        ]
  );

  // CTA Banner
  const [ctaBannerHeadline, setCtaBannerHeadline] = useState(
    initialHome ? initialHome.ctaBanner?.headline || '' : 'Ready to Bring Your Vision to Life?'
  );
  const [ctaBannerSubheadline, setCtaBannerSubheadline] = useState(
    initialHome
      ? initialHome.ctaBanner?.subheadline || ''
      : 'Schedule an introductory consultation with our senior team today.'
  );
  const [ctaBannerCtaLabel, setCtaBannerCtaLabel] = useState(
    initialHome ? initialHome.ctaBanner?.primaryCta?.label || '' : 'Contact Us Today'
  );
  const [ctaBannerCtaHref, setCtaBannerCtaHref] = useState(
    initialHome ? initialHome.ctaBanner?.primaryCta?.href || '' : '/contact'
  );

  /* =========================================================================
     STEP 3: About Page Content State
     ========================================================================= */
  const [aboutHeroHeadline, setAboutHeroHeadline] = useState(
    initialAbout?.hero?.headline || (name ? `About ${name}` : 'Pioneering Excellence & Integrity')
  );
  const [aboutMissionStatement, setAboutMissionStatement] = useState(
    initialAbout?.hero?.missionStatement ||
      'We dedicate our creative energy and technical mastery to building spaces and experiences that inspire human potential.'
  );

  const [valuesSectionTitle, setValuesSectionTitle] = useState(
    initialAbout ? initialAbout.values?.sectionTitle || '' : 'Our Core Principles'
  );
  const [pillars, setPillars] = useState<PillarItem[]>(
    initialAbout
      ? initialAbout.values?.pillars || []
      : [
          { title: 'Authentic Expression', description: 'Honoring natural materiality and structural truth.' },
          { title: 'Sustainable Stewardship', description: 'Creating resilient, future-ready solutions that tread lightly.' },
          { title: 'Client Partnership', description: 'Long-term collaboration grounded in radical transparency.' },
        ]
  );

  const [impactStats, setImpactStats] = useState<ImpactStatItem[]>(
    initialAbout
      ? initialAbout.impactStats?.stats || []
      : [
          { value: '100+', label: 'Completed Engagements', description: 'Across commercial and private spheres.' },
          { value: '98%', label: 'Repeat Client Ratio', description: 'Testament to enduring trust and consistency.' },
        ]
  );

  const [teamSectionTitle, setTeamSectionTitle] = useState(
    initialAbout ? initialAbout.team?.sectionTitle || '' : 'Leadership & Artisans'
  );
  const [teamSectionSubtitle, setTeamSectionSubtitle] = useState(
    initialAbout ? initialAbout.team?.sectionSubtitle || '' : 'Passionate professionals dedicated to perfection.'
  );
  const [teamMembers, setTeamMembers] = useState<TeamMemberItem[]>(
    initialAbout
      ? initialAbout.team?.members || []
      : [
          {
            name: 'Julian Vance',
            role: 'Design Principal & Founder',
            bio: 'Over 15 years leading architectural and branding projects internationally.',
            avatarUrl: '',
          },
        ]
  );

  /* =========================================================================
     STEP 4: Catalog Content State
     ========================================================================= */
  const [catalog, setCatalog] = useState<BusinessCatalog>(
    initialCatalog || { categories: [], items: [] }
  );

  // Fetch registered business types
  useEffect(() => {
    let isMounted = true;
    const fetchTypes = async () => {
      try {
        const res = await fetch('/api/business-types');
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setAvailableTypes(data.businessTypes || []);
            if (data.businessTypes?.length > 0 && !businessType) {
              setBusinessType(data.businessTypes[0].name);
            }
          }
        }
      } catch {
        // Soft fail
      }
    };
    fetchTypes();
    return () => {
      isMounted = false;
    };
  }, [businessType]);

  // Sync initial headlines if newly entered business name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!initialBusiness) {
      const generated = val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(generated);
      if (!heroHeadline) setHeroHeadline(`Welcome to ${val}`);
      if (!aboutHeroHeadline) setAboutHeroHeadline(`About ${val}`);
    }
  };

  const handleCreateBusinessType = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!newTypeName.trim()) return;

    setIsAddingType(true);
    try {
      const res = await fetch('/api/business-types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTypeName.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setAvailableTypes((prev) => [...prev, data.businessType]);
        setBusinessType(data.businessType.name);
        setNewTypeName('');
      } else {
        alert(data.error || 'Failed to add business type');
      }
    } catch {
      alert('Network error adding business type');
    } finally {
      setIsAddingType(false);
    }
  };

  /* =========================================================================
     Upsert Handlers for Each Step
     ========================================================================= */

  // Save Step 1: Business Identity & Contact Info
  const saveStep1 = async (advanceToNext: boolean = false): Promise<boolean> => {
    setStatusMessage(null);

    if (socials.some((s) => s.url.trim() && !s.platform.trim())) {
      setStatusMessage({ type: 'error', text: 'Each social link with a URL must also specify a Platform name.' });
      return false;
    }

    setIsSubmitting(true);

    const businessPayload = {
      name: name.trim(),
      slug: slug.toLowerCase().trim(),
      businessType: businessType || undefined,
      tagline: tagline.trim() || undefined,
      category: category.trim() || 'General Business',
      logoUrl: logoUrl.trim() || undefined,
      contact: {
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        whatsapp: whatsapp.trim() || undefined,
        address: {
          street: street.trim() || undefined,
          city: city.trim() || undefined,
          state: state.trim() || undefined,
          zip: zip.trim() || undefined,
          country: country.trim() || undefined,
        },
        hours: hours.filter((h) => h.day.trim()),
        socials: socials
          .filter((s) => s.platform.trim() && s.url.trim())
          .map((s) => ({ platform: s.platform.trim(), url: s.url.trim() })),
      },
    };

    const validation = CreateBusinessInputSchema.safeParse(businessPayload);
    if (!validation.success) {
      setIsSubmitting(false);
      setStatusMessage({
        type: 'error',
        text: formatZodError(validation.error.issues, 'Invalid business details'),
      });
      return false;
    }

    try {
      const url = businessId ? `/api/businesses/${businessId}` : '/api/businesses';
      const method = businessId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save business info');
      }

      const activeId = data.business.id;
      setBusinessId(activeId);

      // In create mode, smoothly replace URL to edit mode without full reload
      if (!initialBusiness) {
        window.history.replaceState(null, '', `/admin/businesses/${activeId}/edit`);
      }

      setStatusMessage({ type: 'success', text: '✓ Step 1: Business information saved successfully!' });
      setIsSubmitting(false);

      if (advanceToNext) {
        setCurrentStep(2);
      }
      return true;
    } catch (err: unknown) {
      setIsSubmitting(false);
      const msg = err instanceof Error ? err.message : 'Error saving business';
      setStatusMessage({ type: 'error', text: msg });
      return false;
    }
  };

  // Save Step 2: Home Page Content
  const saveStep2 = async (advanceToNext: boolean = false): Promise<boolean> => {
    if (!businessId) {
      setStatusMessage({ type: 'error', text: 'Please complete and save Step 1 first.' });
      return false;
    }

    setStatusMessage(null);

    if (heroSecondaryCtaHref.trim() && !heroSecondaryCtaLabel.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Hero Secondary CTA Link requires a Secondary CTA Label (or clear both fields).',
      });
      return false;
    }

    const validMetrics = metrics
      .filter((m) => m.metric.trim() || m.label.trim())
      .map((m) => ({
        metric: m.metric.trim(),
        label: m.label.trim(),
        suffix: m.suffix?.trim() || undefined,
      }));

    const validHighlights = spotlightHighlights
      .filter((h) => h.label.trim() || h.value.trim())
      .map((h) => ({
        label: h.label.trim(),
        value: h.value.trim(),
      }));

    const hasAnySpotlightInput = Boolean(
      spotlightTitle.trim() ||
        spotlightDescription.trim() ||
        spotlightMediaUrl.trim() ||
        spotlightCtaLabel.trim() ||
        spotlightCtaHref.trim() ||
        validHighlights.length
    );

    if (hasAnySpotlightInput && (!spotlightTitle.trim() || !spotlightDescription.trim())) {
      setStatusMessage({
        type: 'error',
        text: 'Featured Spotlight requires both a Title and Description (or clear the section to omit it).',
      });
      return false;
    }

    const hasAnyBannerInput = Boolean(
      ctaBannerHeadline.trim() ||
        ctaBannerSubheadline.trim() ||
        ctaBannerCtaLabel.trim() ||
        ctaBannerCtaHref.trim()
    );

    if (hasAnyBannerInput && (!ctaBannerHeadline.trim() || !ctaBannerSubheadline.trim())) {
      setStatusMessage({
        type: 'error',
        text: 'Bottom CTA Banner requires both a Headline and Subheadline (or clear the banner to omit it).',
      });
      return false;
    }

    const validSteps = processSteps
      .filter((s) => s.title.trim() || s.description.trim())
      .map((s, idx) => ({
        stepNumber:
          Number.isFinite(Number(s.stepNumber)) && Number(s.stepNumber) >= 1
            ? Math.floor(Number(s.stepNumber))
            : idx + 1,
        title: s.title.trim(),
        description: s.description.trim(),
      }));

    const validTestimonials = testimonialsItems
      .filter((t) => t.authorName.trim() || t.roleOrCompany.trim() || t.quote.trim())
      .map((t) => ({
        authorName: t.authorName.trim(),
        roleOrCompany: t.roleOrCompany.trim(),
        rating: Math.min(5, Math.max(1, Math.round(Number(t.rating) || 5))),
        quote: t.quote.trim(),
        avatarUrl: t.avatarUrl?.trim() || undefined,
      }));

    setIsSubmitting(true);

    const homePayload: HomeContent = {
      hero: {
        headline: heroHeadline.trim() || `Welcome to ${name}`,
        subheadline: heroSubheadline.trim() || tagline || 'Excellence in every detail.',
        badgeText: heroBadgeText.trim() || undefined,
        primaryCta: {
          label: heroPrimaryCtaLabel.trim() || 'Explore Details',
          href: heroPrimaryCtaHref.trim() || '#features',
        },
        secondaryCta: heroSecondaryCtaLabel.trim()
          ? {
              label: heroSecondaryCtaLabel.trim(),
              href: heroSecondaryCtaHref.trim() || '/contact',
            }
          : undefined,
        mediaUrl: heroMediaUrl.trim() || undefined,
      },
      socialProof:
        socialProofHeadline.trim() || validMetrics.length
          ? {
              headline: socialProofHeadline.trim() || undefined,
              metrics: validMetrics,
            }
          : undefined,
      features: {
        sectionTitle: featuresSectionTitle.trim() || 'Our Capabilities',
        sectionSubtitle: featuresSectionSubtitle.trim() || undefined,
        items: featuresItems
          .filter((f) => f.title.trim() || f.description.trim())
          .map((f) => ({
            title: f.title.trim(),
            description: f.description.trim(),
            tag: f.tag?.trim() || undefined,
            iconName: f.iconName?.trim() || undefined,
            price: f.price?.trim() || undefined,
            imageUrl: f.imageUrl?.trim() || undefined,
          })),
      },
      spotlight:
        spotlightTitle.trim() && spotlightDescription.trim()
          ? {
              title: spotlightTitle.trim(),
              description: spotlightDescription.trim(),
              highlights: validHighlights,
              mediaUrl: spotlightMediaUrl.trim() || undefined,
              cta: spotlightCtaLabel.trim()
                ? { label: spotlightCtaLabel.trim(), href: spotlightCtaHref.trim() || '/catalog' }
                : undefined,
            }
          : undefined,
      process: validSteps.length
        ? {
            sectionTitle: processSectionTitle.trim() || 'Our Process',
            sectionSubtitle: processSectionSubtitle.trim() || undefined,
            steps: validSteps,
          }
        : undefined,
      testimonials: validTestimonials.length
        ? {
            sectionTitle: testimonialsSectionTitle.trim() || 'Testimonials',
            sectionSubtitle: testimonialsSectionSubtitle.trim() || undefined,
            items: validTestimonials,
          }
        : undefined,
      ctaBanner:
        ctaBannerHeadline.trim() && ctaBannerSubheadline.trim()
          ? {
              headline: ctaBannerHeadline.trim(),
              subheadline: ctaBannerSubheadline.trim(),
              primaryCta: {
                label: ctaBannerCtaLabel.trim() || 'Contact Us',
                href: ctaBannerCtaHref.trim() || '/contact',
              },
            }
          : undefined,
    };

    const validation = HomeContentSchema.safeParse(homePayload);
    if (!validation.success) {
      setIsSubmitting(false);
      setStatusMessage({
        type: 'error',
        text: formatZodError(validation.error.issues, 'Invalid home content structure'),
      });
      return false;
    }

    try {
      const res = await fetch(`/api/businesses/${businessId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ home: validation.data }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save home content');
      }

      setStatusMessage({ type: 'success', text: '✓ Step 2: Home page content saved successfully!' });
      setIsSubmitting(false);

      if (advanceToNext) {
        setCurrentStep(3);
      }
      return true;
    } catch (err: unknown) {
      setIsSubmitting(false);
      const msg = err instanceof Error ? err.message : 'Error saving home content';
      setStatusMessage({ type: 'error', text: msg });
      return false;
    }
  };

  // Save Step 3: About Page Content
  const saveStep3 = async (advanceToNext: boolean = false): Promise<boolean> => {
    if (!businessId) {
      setStatusMessage({ type: 'error', text: 'Please complete and save Step 1 first.' });
      return false;
    }

    setStatusMessage(null);
    setIsSubmitting(true);

    const validPillars = pillars
      .filter((p) => p.title.trim() || p.description.trim())
      .map((p) => ({
        title: p.title.trim(),
        description: p.description.trim(),
        iconName: p.iconName?.trim() || undefined,
      }));

    const validStats = impactStats
      .filter((s) => s.value.trim() || s.label.trim() || s.description?.trim())
      .map((s) => ({
        value: s.value.trim(),
        label: s.label.trim(),
        description: s.description?.trim() || undefined,
      }));

    const validMembers = teamMembers
      .filter((m) => m.name.trim() || m.role.trim() || m.bio.trim())
      .map((m) => ({
        name: m.name.trim(),
        role: m.role.trim(),
        bio: m.bio.trim(),
        avatarUrl: m.avatarUrl?.trim() || undefined,
      }));

    const aboutPayload: AboutContent = {
      hero: {
        headline: aboutHeroHeadline.trim() || `About ${name}`,
        missionStatement:
          aboutMissionStatement.trim() ||
          tagline ||
          'Dedicated to crafting exceptional value for our clients.',
      },
      values: validPillars.length
        ? {
            sectionTitle: valuesSectionTitle.trim() || 'Our Principles',
            pillars: validPillars,
          }
        : undefined,
      impactStats: validStats.length
        ? {
            stats: validStats,
          }
        : undefined,
      team: validMembers.length
        ? {
            sectionTitle: teamSectionTitle.trim() || 'Leadership',
            sectionSubtitle: teamSectionSubtitle.trim() || undefined,
            members: validMembers,
          }
        : undefined,
    };

    const validation = AboutContentSchema.safeParse(aboutPayload);
    if (!validation.success) {
      setIsSubmitting(false);
      setStatusMessage({
        type: 'error',
        text: formatZodError(validation.error.issues, 'Invalid about content structure'),
      });
      return false;
    }

    try {
      const res = await fetch(`/api/businesses/${businessId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ about: validation.data }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save about content');
      }

      setStatusMessage({ type: 'success', text: '✓ Step 3: About page content saved successfully!' });
      setIsSubmitting(false);

      if (advanceToNext) {
        setCurrentStep(4);
      }
      return true;
    } catch (err: unknown) {
      setIsSubmitting(false);
      const msg = err instanceof Error ? err.message : 'Error saving about content';
      setStatusMessage({ type: 'error', text: msg });
      return false;
    }
  };

  // Save Step 4: Catalog Content
  const saveStep4 = async (): Promise<boolean> => {
    if (!businessId) {
      setStatusMessage({ type: 'error', text: 'Please complete and save Step 1 first.' });
      return false;
    }

    setStatusMessage(null);
    setIsSubmitting(true);

    const validation = BusinessCatalogSchema.safeParse(catalog);
    if (!validation.success) {
      setIsSubmitting(false);
      const msg = validation.error.issues?.[0]?.message || 'Invalid catalog structure';
      setStatusMessage({ type: 'error', text: msg });
      return false;
    }

    try {
      const res = await fetch(`/api/businesses/${businessId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ catalog: validation.data }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save catalog');
      }

      setStatusMessage({
        type: 'success',
        text: '✓ All steps completed! Business, Home, About, and Catalog pages are fully up to date.',
      });
      setIsSubmitting(false);
      return true;
    } catch (err: unknown) {
      setIsSubmitting(false);
      const msg = err instanceof Error ? err.message : 'Error saving catalog';
      setStatusMessage({ type: 'error', text: msg });
      return false;
    }
  };

  // Generic Save for active step
  const handleSaveActiveStep = async (advance: boolean = false) => {
    if (currentStep === 1) await saveStep1(advance);
    else if (currentStep === 2) await saveStep2(advance);
    else if (currentStep === 3) await saveStep3(advance);
    else if (currentStep === 4) await saveStep4();
  };

  const previewHash = encodeUiHash(DEFAULT_UI_INDICES);
  const liveUrl = slug ? `/${previewHash}/${slug}` : null;

  return (
    <div className="space-y-6">
      {/* Top Header & Context */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {initialBusiness ? `Edit Business: ${initialBusiness.name}` : 'Create New Business'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Complete each layered section. You can save and navigate steps at any time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!initialBusiness && (
            <Link
              href="/admin/businesses/new?mode=json"
              className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors whitespace-nowrap shadow-2xs"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Switch to JSON Paste</span>
            </Link>
          )}

          {liveUrl && (
            <Link
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 transition-colors shadow-2xs whitespace-nowrap"
            >
              <span>Live Preview</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}

          <Link
            href="/admin/businesses"
            className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Businesses List</span>
          </Link>
        </div>
      </div>

      {/* Status Feedback Banner */}
      {statusMessage && (
        <div
          className={`flex items-start space-x-2.5 p-4 rounded-lg text-sm border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 font-medium">{statusMessage.text}</div>
        </div>
      )}

      {/* Multi-Layered Step Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-1.5 bg-slate-100/80 rounded-xl border border-slate-200">
        {[
          { step: 1, label: '1. Business Identity', icon: Building2 },
          { step: 2, label: '2. Home Content', icon: HomeIcon },
          { step: 3, label: '3. About Content', icon: InfoIcon },
          { step: 4, label: '4. Catalog & Menu', icon: BookOpen },
        ].map(({ step, label, icon: Icon }) => {
          const isActive = currentStep === step;
          const isAccessible = step === 1 || Boolean(businessId);

          return (
            <button
              key={step}
              type="button"
              disabled={!isAccessible}
              onClick={() => {
                if (isAccessible) {
                  setStatusMessage(null);
                  setCurrentStep(step);
                }
              }}
              className={`flex items-center justify-center space-x-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : isAccessible
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  : 'text-slate-400 cursor-not-allowed opacity-60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          STEP 1: Business Identity & Contact Info
          ===================================================================== */}
      {currentStep === 1 && (
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-2xs space-y-8">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Step 1: Core Business Identity & Contact Info</h2>
            <p className="text-xs text-slate-500 mt-1">
              Defines the master entity record, custom URL slug, and official contact coordinates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Business Name *"
              value={name}
              onChange={handleNameChange}
              placeholder="e.g. Apex Studio"
              required
            />

            <Input
              label="URL Slug *"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="apex-studio"
              required
              helperText="Determines website address: /hash/slug"
            />

            {/* Business Type Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Business Type / Vertical</label>
              <div className="flex space-x-2">
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="flex-1 h-9 rounded-md border border-slate-300 bg-white px-3 py-1 text-sm text-slate-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-slate-950"
                >
                  <option value="" className="text-slate-500">Select a business type...</option>
                  {availableTypes.map((t) => (
                    <option key={t.id} value={t.name} className="text-slate-900">
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Add New Type inline */}
              <div className="flex space-x-2 pt-2">
                <input
                  type="text"
                  placeholder="Or define new vertical..."
                  value={newTypeName}
                  onChange={(e) => setNewTypeName(e.target.value)}
                  className="flex-1 h-8 rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCreateBusinessType}
                  disabled={isAddingType || !newTypeName.trim()}
                  className="h-8 text-xs shrink-0"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add
                </Button>
              </div>
            </div>

            <Input
              label="Tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Crafting timeless brand experiences"
            />

            <Input
              label="Sub-Category / Discipline"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Architecture & Design Studio"
            />
          </div>

          {/* Logo Upload */}
          <div className="pt-4 border-t border-slate-100">
            <MediaUploader
              label="Brand Logo"
              currentValue={logoUrl}
              onMediaSelected={setLogoUrl}
              businessType={businessType}
              folder="logos"
            />
          </div>

          {/* Direct Coordinates */}
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-500 text-[11px]">
              Direct Contact Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Primary Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="studio@example.com"
              />
              <Input
                label="Direct Phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (512) 890-2345"
              />
              <Input
                label="WhatsApp"
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+15128902345"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <Input
                  label="Street Address"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="450 Congress Ave, Suite 1200"
                />
              </div>
              <Input
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Austin"
              />
              <Input
                label="State / Province"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="TX"
              />
              <Input
                label="ZIP / Postal Code"
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="78701"
              />
              <Input
                label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="United States"
              />
            </div>
          </div>

          {/* Business Hours */}
          <div className="pt-6 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-500 text-[11px]">
                Operating Hours
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setHours([...hours, { day: 'New Day Range', open: '9:00 AM', close: '5:00 PM', isClosed: false }])
                }
                className="h-7 text-xs"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Day
              </Button>
            </div>

            <div className="space-y-2">
              {hours.map((h, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 bg-slate-50 rounded-md border border-slate-200 text-xs">
                  <input
                    type="text"
                    value={h.day}
                    onChange={(e) => {
                      const updated = [...hours];
                      updated[idx].day = e.target.value;
                      setHours(updated);
                    }}
                    placeholder="Day range"
                    className="flex-1 h-7 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                  />
                  {!h.isClosed ? (
                    <>
                      <input
                        type="text"
                        value={h.open}
                        onChange={(e) => {
                          const updated = [...hours];
                          updated[idx].open = e.target.value;
                          setHours(updated);
                        }}
                        placeholder="Open"
                        className="w-24 h-7 px-2 border border-slate-300 rounded bg-white text-center text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      />
                      <span className="text-slate-600 font-medium">to</span>
                      <input
                        type="text"
                        value={h.close}
                        onChange={(e) => {
                          const updated = [...hours];
                          updated[idx].close = e.target.value;
                          setHours(updated);
                        }}
                        placeholder="Close"
                        className="w-24 h-7 px-2 border border-slate-300 rounded bg-white text-center text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      />
                    </>
                  ) : (
                    <span className="px-4 text-slate-400 italic">Closed</span>
                  )}
                  <label className="flex items-center space-x-1 cursor-pointer pl-2">
                    <input
                      type="checkbox"
                      checked={h.isClosed}
                      onChange={(e) => {
                        const updated = [...hours];
                        updated[idx].isClosed = e.target.checked;
                        setHours(updated);
                      }}
                      className="rounded"
                    />
                    <span>Closed</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setHours(hours.filter((_, i) => i !== idx))}
                    className="p-1 text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Social Links */}
          <div className="pt-6 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-500 text-[11px]">
                Social Profiles
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSocials([...socials, { platform: '', url: '' }])}
                className="h-7 text-xs"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Social Link
              </Button>
            </div>

            {socials.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No social links configured yet.</p>
            ) : (
              <div className="space-y-2">
                {socials.map((social, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 p-2 bg-slate-50 rounded-md border border-slate-200 text-xs"
                  >
                    <input
                      type="text"
                      value={social.platform}
                      onChange={(e) => setSocials(updateItemAt(socials, idx, { platform: e.target.value }))}
                      placeholder="Platform (e.g. Instagram, LinkedIn)"
                      className="sm:w-44 h-7 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <input
                      type="url"
                      value={social.url}
                      onChange={(e) => setSocials(updateItemAt(socials, idx, { url: e.target.value }))}
                      placeholder="https://instagram.com/yourhandle"
                      className="flex-1 h-7 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <button
                      type="button"
                      onClick={() => setSocials(socials.filter((_, i) => i !== idx))}
                      className="p-1 text-red-500 hover:text-red-700 self-end sm:self-center"
                      aria-label="Remove social link"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 2: Home Page Content
          ===================================================================== */}
      {currentStep === 2 && (
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-2xs space-y-8">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Step 2: Home Page Content & Narrative</h2>
            <p className="text-xs text-slate-500 mt-1">
              Configures the Hero, Social Proof metrics, Capabilities, Spotlight showcase, Process steps, Testimonials, and CTA Banner sections.
            </p>
          </div>

          {/* Hero Section */}
          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
              Hero Section (Above the Fold)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Headline *"
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                placeholder="Designing Spaces That Inspire Potential"
                required
              />
              <Input
                label="Badge Text"
                value={heroBadgeText}
                onChange={(e) => setHeroBadgeText(e.target.value)}
                placeholder="2026 Architectural Honoree"
              />
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subheadline *</label>
                <textarea
                  value={heroSubheadline}
                  onChange={(e) => setHeroSubheadline(e.target.value)}
                  rows={2}
                  className="w-full rounded-md border border-slate-300 bg-white p-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950"
                  placeholder="We partner with visionary founders to create award-winning architecture..."
                  required
                />
              </div>

              <Input
                label="Primary CTA Label *"
                value={heroPrimaryCtaLabel}
                onChange={(e) => setHeroPrimaryCtaLabel(e.target.value)}
                placeholder="Explore Selected Works"
              />
              <Input
                label="Primary CTA Link *"
                value={heroPrimaryCtaHref}
                onChange={(e) => setHeroPrimaryCtaHref(e.target.value)}
                placeholder="#features"
              />
              <Input
                label="Secondary CTA Label (Optional)"
                value={heroSecondaryCtaLabel}
                onChange={(e) => setHeroSecondaryCtaLabel(e.target.value)}
                placeholder="Request Consultation"
              />
              <Input
                label="Secondary CTA Link"
                value={heroSecondaryCtaHref}
                onChange={(e) => setHeroSecondaryCtaHref(e.target.value)}
                placeholder="/contact"
              />
            </div>

            <MediaUploader
              label="Hero Image / Visual"
              currentValue={heroMediaUrl}
              onMediaSelected={setHeroMediaUrl}
              businessType={businessType}
              folder="hero"
            />
          </div>

          {/* Social Proof / Trust Metrics */}
          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
                  Social Proof & Trust Metrics (Optional)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Trust headline and highlight counters rendered below the hero.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setMetrics([...metrics, { metric: '', label: '', suffix: '' }])}
                className="h-7 text-xs shrink-0"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Metric
              </Button>
            </div>

            <Input
              label="Trust Bar Headline"
              value={socialProofHeadline}
              onChange={(e) => setSocialProofHeadline(e.target.value)}
              placeholder="Trusted by visionary leaders worldwide"
            />

            {metrics.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No metrics added yet.</p>
            ) : (
              <div className="space-y-2">
                {metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 bg-white rounded-md border border-slate-200 text-xs items-center"
                  >
                    <input
                      type="text"
                      placeholder="Metric (e.g. 10+)"
                      value={m.metric}
                      onChange={(e) => setMetrics(updateItemAt(metrics, idx, { metric: e.target.value }))}
                      className="sm:col-span-3 h-8 px-2 border border-slate-300 rounded bg-white font-semibold text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <input
                      type="text"
                      placeholder="Suffix (e.g. %, yrs)"
                      value={m.suffix || ''}
                      onChange={(e) => setMetrics(updateItemAt(metrics, idx, { suffix: e.target.value }))}
                      className="sm:col-span-2 h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <input
                      type="text"
                      placeholder="Label (e.g. Years Experience)"
                      value={m.label}
                      onChange={(e) => setMetrics(updateItemAt(metrics, idx, { label: e.target.value }))}
                      className="sm:col-span-6 h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setMetrics(metrics.filter((_, i) => i !== idx))}
                        className="p-1 text-red-500 hover:text-red-700"
                        aria-label="Remove metric"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Features / Capabilities */}
          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
                  Capabilities / Features
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Rendered on the selected Card preset.</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setFeaturesItems([
                    ...featuresItems,
                    {
                      title: 'New Service',
                      description: 'Description of service capabilities and outcomes.',
                      tag: 'Feature',
                      iconName: 'Sparkles',
                      price: '',
                      imageUrl: '',
                    },
                  ])
                }
                className="h-7 text-xs shrink-0"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Capability
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Section Title *"
                value={featuresSectionTitle}
                onChange={(e) => setFeaturesSectionTitle(e.target.value)}
                placeholder="Our Signature Capabilities"
              />
              <Input
                label="Section Subtitle"
                value={featuresSectionSubtitle}
                onChange={(e) => setFeaturesSectionSubtitle(e.target.value)}
                placeholder="Bespoke offerings crafted with enduring precision."
              />
            </div>

            {featuresItems.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No capabilities added yet.</p>
            ) : (
              <div className="space-y-3">
                {featuresItems.map((item, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-md border border-slate-200 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700">Capability #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setFeaturesItems(featuresItems.filter((_, i) => i !== idx))}
                        className="text-red-500 hover:text-red-700"
                        aria-label="Remove capability"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        placeholder="Title *"
                        value={item.title}
                        onChange={(e) =>
                          setFeaturesItems(updateItemAt(featuresItems, idx, { title: e.target.value }))
                        }
                        className="sm:col-span-2 h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      />
                      <input
                        type="text"
                        placeholder="Tag / Category"
                        value={item.tag || ''}
                        onChange={(e) =>
                          setFeaturesItems(updateItemAt(featuresItems, idx, { tag: e.target.value }))
                        }
                        className="h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      />
                      <input
                        type="text"
                        placeholder="Price (optional)"
                        value={item.price || ''}
                        onChange={(e) =>
                          setFeaturesItems(updateItemAt(featuresItems, idx, { price: e.target.value }))
                        }
                        className="h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                      <label className="text-[11px] font-medium text-slate-600">Icon (optional)</label>
                      <select
                        value={item.iconName || ''}
                        onChange={(e) =>
                          setFeaturesItems(updateItemAt(featuresItems, idx, { iconName: e.target.value }))
                        }
                        className="sm:col-span-3 h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      >
                        <option value="" className="text-slate-500">Default / None</option>
                        {ICON_OPTIONS.map((icon) => (
                          <option key={icon} value={icon} className="text-slate-900">
                            {icon}
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      placeholder="Description *"
                      value={item.description}
                      onChange={(e) =>
                        setFeaturesItems(updateItemAt(featuresItems, idx, { description: e.target.value }))
                      }
                      rows={2}
                      className="w-full p-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <details className="rounded border border-slate-200 bg-slate-50/70 p-2">
                      <summary className="cursor-pointer font-medium text-slate-700 flex items-center justify-between">
                        <span>Card Image (Optional)</span>
                        <span className="text-[11px] text-slate-500">
                          {item.imageUrl ? 'Image attached' : 'None'}
                        </span>
                      </summary>
                      <div className="pt-3">
                        <MediaUploader
                          label={`Capability #${idx + 1} Image`}
                          currentValue={item.imageUrl || ''}
                          onMediaSelected={(url) =>
                            setFeaturesItems(updateItemAt(featuresItems, idx, { imageUrl: url }))
                          }
                          businessType={businessType}
                          folder="features"
                        />
                      </div>
                    </details>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Featured Spotlight */}
          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
                  Featured Spotlight (Optional)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Highlighted showcase with image, bullet specs/highlights, and call to action.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {(spotlightTitle || spotlightDescription || spotlightMediaUrl || spotlightHighlights.length > 0) && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSpotlightTitle('');
                      setSpotlightDescription('');
                      setSpotlightHighlights([]);
                      setSpotlightMediaUrl('');
                      setSpotlightCtaLabel('');
                      setSpotlightCtaHref('');
                    }}
                    className="h-7 text-xs text-red-600 hover:text-red-700"
                  >
                    Clear Section
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setSpotlightHighlights([...spotlightHighlights, { label: '', value: '' }])
                  }
                  className="h-7 text-xs"
                >
                  <Plus className="w-3 h-3 mr-1" /> Add Highlight
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Spotlight Title"
                value={spotlightTitle}
                onChange={(e) => setSpotlightTitle(e.target.value)}
                placeholder="The Kyoto Bamboo Pavilion"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input
                  label="CTA Label"
                  value={spotlightCtaLabel}
                  onChange={(e) => setSpotlightCtaLabel(e.target.value)}
                  placeholder="View Portfolio"
                />
                <Input
                  label="CTA Link"
                  value={spotlightCtaHref}
                  onChange={(e) => setSpotlightCtaHref(e.target.value)}
                  placeholder="/catalog"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Spotlight Description</label>
              <textarea
                value={spotlightDescription}
                onChange={(e) => setSpotlightDescription(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-slate-300 p-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950"
                placeholder="Tell the story behind your flagship offering, signature project, or experience..."
              />
            </div>

            {spotlightHighlights.length > 0 && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Highlights / Key Specs</label>
                {spotlightHighlights.map((highlight, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 p-2 bg-white rounded-md border border-slate-200 text-xs"
                  >
                    <input
                      type="text"
                      placeholder="Label (e.g. Timeline)"
                      value={highlight.label}
                      onChange={(e) =>
                        setSpotlightHighlights(
                          updateItemAt(spotlightHighlights, idx, { label: e.target.value })
                        )
                      }
                      className="sm:w-44 h-7 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g. 8 Weeks / Carbon Neutral)"
                      value={highlight.value}
                      onChange={(e) =>
                        setSpotlightHighlights(
                          updateItemAt(spotlightHighlights, idx, { value: e.target.value })
                        )
                      }
                      className="flex-1 h-7 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSpotlightHighlights(spotlightHighlights.filter((_, i) => i !== idx))
                      }
                      className="p-1 text-red-500 hover:text-red-700 self-end sm:self-center"
                      aria-label="Remove highlight"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <MediaUploader
              label="Spotlight Visual / Image"
              currentValue={spotlightMediaUrl}
              onMediaSelected={setSpotlightMediaUrl}
              businessType={businessType}
              folder="spotlight"
            />
          </div>

          {/* Process / Methodology */}
          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
                  Process / Methodology (Optional)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Step-by-step workflow displayed directly above Testimonials.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setProcessSteps([
                    ...processSteps,
                    {
                      stepNumber: processSteps.length + 1,
                      title: '',
                      description: '',
                    },
                  ])
                }
                className="h-7 text-xs shrink-0"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Step
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Section Title"
                value={processSectionTitle}
                onChange={(e) => setProcessSectionTitle(e.target.value)}
                placeholder="Our Proven Methodology"
              />
              <Input
                label="Section Subtitle"
                value={processSectionSubtitle}
                onChange={(e) => setProcessSectionSubtitle(e.target.value)}
                placeholder="How we take every project from vision to delivery."
              />
            </div>

            {processSteps.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No process steps added yet.</p>
            ) : (
              <div className="space-y-3">
                {processSteps.map((step, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-md border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="number"
                          min={1}
                          value={step.stepNumber}
                          onChange={(e) =>
                            setProcessSteps(
                              updateItemAt(processSteps, idx, {
                                stepNumber: Math.max(1, parseInt(e.target.value, 10) || 1),
                              })
                            )
                          }
                          className="w-16 h-8 px-2 border border-slate-300 rounded bg-white font-semibold text-center text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-950"
                          title="Step Number"
                        />
                        <input
                          type="text"
                          placeholder="Step Title *"
                          value={step.title}
                          onChange={(e) =>
                            setProcessSteps(updateItemAt(processSteps, idx, { title: e.target.value }))
                          }
                          className="flex-1 h-8 px-2 border border-slate-300 rounded bg-white font-semibold text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setProcessSteps(processSteps.filter((_, i) => i !== idx))}
                        className="p-1 text-red-500 hover:text-red-700"
                        aria-label="Remove process step"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      placeholder="Step Description *"
                      value={step.description}
                      onChange={(e) =>
                        setProcessSteps(updateItemAt(processSteps, idx, { description: e.target.value }))
                      }
                      rows={2}
                      className="w-full p-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Testimonials */}
          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
                  Testimonials (Optional)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Client quotes, ratings, and attribution shown in the Testimonials showcase.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setTestimonialsItems([
                    ...testimonialsItems,
                    {
                      authorName: '',
                      roleOrCompany: '',
                      rating: 5,
                      quote: '',
                      avatarUrl: '',
                    },
                  ])
                }
                className="h-7 text-xs shrink-0"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Testimonial
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Section Title"
                value={testimonialsSectionTitle}
                onChange={(e) => setTestimonialsSectionTitle(e.target.value)}
                placeholder="Voices of Trust"
              />
              <Input
                label="Section Subtitle"
                value={testimonialsSectionSubtitle}
                onChange={(e) => setTestimonialsSectionSubtitle(e.target.value)}
                placeholder="Trusted reflections from our clients and partners."
              />
            </div>

            {testimonialsItems.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No testimonials added yet.</p>
            ) : (
              <div className="space-y-3">
                {testimonialsItems.map((t, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-md border border-slate-200 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700">Testimonial #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setTestimonialsItems(testimonialsItems.filter((_, i) => i !== idx))
                        }
                        className="text-red-500 hover:text-red-700"
                        aria-label="Remove testimonial"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        placeholder="Author Name *"
                        value={t.authorName}
                        onChange={(e) =>
                          setTestimonialsItems(
                            updateItemAt(testimonialsItems, idx, { authorName: e.target.value })
                          )
                        }
                        className="h-8 px-2 border border-slate-300 rounded bg-white font-medium text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      />
                      <input
                        type="text"
                        placeholder="Role or Company *"
                        value={t.roleOrCompany}
                        onChange={(e) =>
                          setTestimonialsItems(
                            updateItemAt(testimonialsItems, idx, { roleOrCompany: e.target.value })
                          )
                        }
                        className="sm:col-span-2 h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      />
                      <select
                        value={t.rating}
                        onChange={(e) =>
                          setTestimonialsItems(
                            updateItemAt(testimonialsItems, idx, {
                              rating: Math.min(5, Math.max(1, parseInt(e.target.value, 10) || 5)),
                            })
                          )
                        }
                        className="h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      >
                        {[5, 4, 3, 2, 1].map((stars) => (
                          <option key={stars} value={stars} className="text-slate-900">
                            {stars} Star{stars > 1 ? 's' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      placeholder="Client Quote *"
                      value={t.quote}
                      onChange={(e) =>
                        setTestimonialsItems(
                          updateItemAt(testimonialsItems, idx, { quote: e.target.value })
                        )
                      }
                      rows={2}
                      className="w-full p-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <details className="rounded border border-slate-200 bg-slate-50/70 p-2">
                      <summary className="cursor-pointer font-medium text-slate-700 flex items-center justify-between">
                        <span>Author Avatar (Optional)</span>
                        <span className="text-[11px] text-slate-500">
                          {t.avatarUrl ? 'Avatar attached' : 'None'}
                        </span>
                      </summary>
                      <div className="pt-3">
                        <MediaUploader
                          label={`Testimonial #${idx + 1} Avatar`}
                          currentValue={t.avatarUrl || ''}
                          onMediaSelected={(url) =>
                            setTestimonialsItems(
                              updateItemAt(testimonialsItems, idx, { avatarUrl: url })
                            )
                          }
                          businessType={businessType}
                          folder="testimonials"
                        />
                      </div>
                    </details>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* High-Impact CTA Banner */}
          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
                  Bottom CTA Banner (Optional)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Closing conversion banner above the footer. Leave Headline & Subheadline blank to hide.
                </p>
              </div>
              {(ctaBannerHeadline || ctaBannerSubheadline || ctaBannerCtaLabel || ctaBannerCtaHref) && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCtaBannerHeadline('');
                    setCtaBannerSubheadline('');
                    setCtaBannerCtaLabel('');
                    setCtaBannerCtaHref('');
                  }}
                  className="h-7 text-xs text-red-600 hover:text-red-700 shrink-0"
                >
                  Clear Banner
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Banner Headline"
                value={ctaBannerHeadline}
                onChange={(e) => setCtaBannerHeadline(e.target.value)}
                placeholder="Ready to Bring Your Vision to Life?"
              />
              <Input
                label="CTA Button Label"
                value={ctaBannerCtaLabel}
                onChange={(e) => setCtaBannerCtaLabel(e.target.value)}
                placeholder="Contact Us Today"
              />
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <Input
                    label="Banner Subheadline"
                    value={ctaBannerSubheadline}
                    onChange={(e) => setCtaBannerSubheadline(e.target.value)}
                    placeholder="Schedule an introductory consultation with our team today."
                  />
                </div>
                <Input
                  label="CTA Button Link"
                  value={ctaBannerCtaHref}
                  onChange={(e) => setCtaBannerCtaHref(e.target.value)}
                  placeholder="/contact"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 3: About Page Content
          ===================================================================== */}
      {currentStep === 3 && (
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-2xs space-y-8">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Step 3: About Page Content & Heritage</h2>
            <p className="text-xs text-slate-500 mt-1">
              Defines the mission statement, core principles/pillars, impact statistics, and team leadership.
            </p>
          </div>

          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
              Narrative Origin & Mission
            </h3>
            <Input
              label="About Headline *"
              value={aboutHeroHeadline}
              onChange={(e) => setAboutHeroHeadline(e.target.value)}
              placeholder="Pioneering the Intersection of Design & Well-Being"
              required
            />
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mission Statement *</label>
              <textarea
                value={aboutMissionStatement}
                onChange={(e) => setAboutMissionStatement(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-slate-300 bg-white p-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950"
                placeholder="Founded on a radical principle: architecture should not merely house human activity—it must elevate it."
                required
              />
            </div>
          </div>

          {/* Guiding Principles / Pillars */}
          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
                Core Principles / Pillars
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setPillars([
                    ...pillars,
                    { title: 'New Principle', description: 'Description of core value or operating philosophy.' },
                  ])
                }
                className="h-7 text-xs"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Principle
              </Button>
            </div>

            <Input
              label="Section Title"
              value={valuesSectionTitle}
              onChange={(e) => setValuesSectionTitle(e.target.value)}
              placeholder="Our Guiding Principles"
            />

            <div className="space-y-3">
              {pillars.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No guiding principles added yet.</p>
              ) : (
                pillars.map((pillar, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-md border border-slate-200 space-y-2 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <input
                        type="text"
                        placeholder="Title *"
                        value={pillar.title}
                        onChange={(e) =>
                          setPillars(updateItemAt(pillars, idx, { title: e.target.value }))
                        }
                        className="font-semibold text-slate-900 h-8 px-2 border border-slate-300 rounded bg-white flex-1 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      />
                      <select
                        value={pillar.iconName || ''}
                        onChange={(e) =>
                          setPillars(updateItemAt(pillars, idx, { iconName: e.target.value }))
                        }
                        className="sm:w-44 h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      >
                        <option value="" className="text-slate-500">Icon: Default / None</option>
                        {ICON_OPTIONS.map((icon) => (
                          <option key={icon} value={icon} className="text-slate-900">
                            {icon}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setPillars(pillars.filter((_, i) => i !== idx))}
                        className="text-red-500 hover:text-red-700 self-end sm:self-center p-1"
                        aria-label="Remove principle"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      placeholder="Description *"
                      value={pillar.description}
                      onChange={(e) =>
                        setPillars(updateItemAt(pillars, idx, { description: e.target.value }))
                      }
                      rows={2}
                      className="w-full p-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Impact Stats / Track Record */}
          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
                  Impact Stats / Track Record (Optional)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Highlighted proof figures rendered on the About page.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setImpactStats([...impactStats, { value: '', label: '', description: '' }])
                }
                className="h-7 text-xs shrink-0"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Impact Stat
              </Button>
            </div>

            {impactStats.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No impact stats added yet.</p>
            ) : (
              <div className="space-y-2.5">
                {impactStats.map((stat, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 bg-white rounded-md border border-slate-200 text-xs items-center"
                  >
                    <input
                      type="text"
                      placeholder="Value * (e.g. 100+)"
                      value={stat.value}
                      onChange={(e) =>
                        setImpactStats(updateItemAt(impactStats, idx, { value: e.target.value }))
                      }
                      className="sm:col-span-3 h-8 px-2 border border-slate-300 rounded bg-white font-semibold text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <input
                      type="text"
                      placeholder="Label * (e.g. Engagements)"
                      value={stat.label}
                      onChange={(e) =>
                        setImpactStats(updateItemAt(impactStats, idx, { label: e.target.value }))
                      }
                      className="sm:col-span-4 h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <input
                      type="text"
                      placeholder="Description (optional)"
                      value={stat.description || ''}
                      onChange={(e) =>
                        setImpactStats(
                          updateItemAt(impactStats, idx, { description: e.target.value })
                        )
                      }
                      className="sm:col-span-4 h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setImpactStats(impactStats.filter((_, i) => i !== idx))}
                        className="p-1 text-red-500 hover:text-red-700"
                        aria-label="Remove impact stat"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Team & Leadership */}
          <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-600 text-[11px]">
                  Team & Leadership (Optional)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Profiles, leadership bios, and portraits displayed on the About page.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setTeamMembers([
                    ...teamMembers,
                    { name: '', role: '', bio: '', avatarUrl: '' },
                  ])
                }
                className="h-7 text-xs shrink-0"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Team Member
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Section Title"
                value={teamSectionTitle}
                onChange={(e) => setTeamSectionTitle(e.target.value)}
                placeholder="Leadership & Artisans"
              />
              <Input
                label="Section Subtitle"
                value={teamSectionSubtitle}
                onChange={(e) => setTeamSectionSubtitle(e.target.value)}
                placeholder="Passionate professionals dedicated to perfection."
              />
            </div>

            {teamMembers.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No team members added yet.</p>
            ) : (
              <div className="space-y-3">
                {teamMembers.map((member, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white rounded-md border border-slate-200 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700">Team Member #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setTeamMembers(teamMembers.filter((_, i) => i !== idx))}
                        className="text-red-500 hover:text-red-700"
                        aria-label="Remove team member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Full Name *"
                        value={member.name}
                        onChange={(e) =>
                          setTeamMembers(updateItemAt(teamMembers, idx, { name: e.target.value }))
                        }
                        className="h-8 px-2 border border-slate-300 rounded bg-white font-medium text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      />
                      <input
                        type="text"
                        placeholder="Role / Title *"
                        value={member.role}
                        onChange={(e) =>
                          setTeamMembers(updateItemAt(teamMembers, idx, { role: e.target.value }))
                        }
                        className="h-8 px-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                      />
                    </div>
                    <textarea
                      placeholder="Short Bio *"
                      value={member.bio}
                      onChange={(e) =>
                        setTeamMembers(updateItemAt(teamMembers, idx, { bio: e.target.value }))
                      }
                      rows={2}
                      className="w-full p-2 border border-slate-300 rounded bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
                    />
                    <details className="rounded border border-slate-200 bg-slate-50/70 p-2">
                      <summary className="cursor-pointer font-medium text-slate-700 flex items-center justify-between">
                        <span>Portrait / Avatar (Optional)</span>
                        <span className="text-[11px] text-slate-500">
                          {member.avatarUrl ? 'Avatar attached' : 'None'}
                        </span>
                      </summary>
                      <div className="pt-3">
                        <MediaUploader
                          label={`Team Member #${idx + 1} Avatar`}
                          currentValue={member.avatarUrl || ''}
                          onMediaSelected={(url) =>
                            setTeamMembers(
                              updateItemAt(teamMembers, idx, { avatarUrl: url })
                            )
                          }
                          businessType={businessType}
                          folder="team"
                        />
                      </div>
                    </details>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 4: Catalog & Menu Content
          ===================================================================== */}
      {currentStep === 4 && (
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-2xs space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Step 4: Curated Catalog & Offerings</h2>
            <p className="text-xs text-slate-500 mt-1">
              Add categories, individual items, pricing, and cross-category associations.
            </p>
          </div>

          <CatalogManager value={catalog} onChange={setCatalog} />
        </div>
      )}

      {/* Navigation Footer for Current Step */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-start">
          {currentStep > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setStatusMessage(null);
                setCurrentStep((prev) => Math.max(1, prev - 1));
              }}
              className="text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
              Previous Step
            </Button>
          ) : (
            <Link
              href="/admin/businesses"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Cancel & Exit
            </Link>
          )}

          {currentStep > 1 && (
            <Link
              href="/admin/businesses"
              className="text-xs text-slate-500 hover:text-slate-800 transition-colors"
              title="Previously saved steps remain saved in the database."
            >
              Exit to Dashboard
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full sm:w-fit justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleSaveActiveStep(false)}
            disabled={isSubmitting}
            className="text-xs w-full justify-center whitespace-nowrap"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
            ) : (
              <Save className="w-3.5 h-3.5 mr-1.5" />
            )}
            Save Step {currentStep}
          </Button>

          {currentStep < 4 ? (
            <Button
              type="button"
              onClick={() => handleSaveActiveStep(true)}
              disabled={isSubmitting}
              className="text-xs bg-slate-900 hover:bg-slate-800 text-white w-full justify-center whitespace-nowrap"
            >
              <span>Save & Next</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => handleSaveActiveStep(false)}
              disabled={isSubmitting}
              className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white w-full justify-center whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
              <span>Save Catalog & Finish</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
