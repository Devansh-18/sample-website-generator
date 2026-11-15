import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BusinessService } from '@/lib/services/business.service';
import { decodeUiHash } from '@/lib/ui-hash';
import { getFontByIndex } from '@/lib/registries/fonts';
import {
  getNavbarByIndex,
  getHeroByIndex,
  getCardSuiteByIndex,
  getFooterByIndex,
  getButtonByIndex,
  maskToCraftingIds,
} from '@/lib/registries';
import { constructMetadata } from '@/lib/config/site';
import { MotionFadeUp } from '@/components/motion/MotionFadeUp';
import { MotionStagger, MotionStaggerItem } from '@/components/motion/MotionStagger';
import { GlassBlob3D, SectionDivider, SectionBottomSpacer, SectionWalkUpHold, SectionWalkUpReveal } from '@/components/crafting';
import { resolveBusinessHref } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';
import { getFallbackImage } from '@/lib/media/fallback';

interface PageProps {
  params: Promise<{
    uiHash: string;
    businessSlug: string;
  }>;
  searchParams?: Promise<{
    blobs?: string;
    parallax?: string;
    curves?: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { businessSlug } = await params;
  try {
    const { business, home } = await BusinessService.getHomePageData(businessSlug);
    return constructMetadata({
      title: `${business.name} | ${business.tagline || 'Official Website'}`,
      description:
        home?.hero?.subheadline ||
        business.tagline ||
        `Official website preview for ${business.name}.`,
    });
  } catch {
    return constructMetadata({
      title: 'Business Not Found',
      noIndex: true,
    });
  }
}

export default async function BusinessHomePage({ params, searchParams }: PageProps) {
  const { uiHash, businessSlug } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;

  let pageData;
  try {
    pageData = await BusinessService.getHomePageData(businessSlug);
  } catch {
    notFound();
  }

  const { business, home } = pageData;

  // Decode UI Hash to resolve orthogonal component and design selections
  const indices = decodeUiHash(uiHash);
  const font = getFontByIndex(indices.fontIndex);
  const NavbarComponent = getNavbarByIndex(indices.navbarIndex);
  const HeroComponent = getHeroByIndex(indices.heroIndex);
  const {
    FeatureCard,
    TestimonialCard,
    ProcessStepCard,
    StatCard,
  } = getCardSuiteByIndex(indices.servicesIndex);
  const FooterComponent = getFooterByIndex(indices.footerIndex);
  const ButtonComponent = getButtonByIndex(indices.buttonIndex);

  // Crafting components multiselection: directly matched from UI Hash (URL-driven, zero DB dependency)
  const enabledCrafting = maskToCraftingIds(indices.craftingMask);
  const showBlobs = resolvedSearchParams?.blobs !== undefined
    ? resolvedSearchParams.blobs === 'true'
    : enabledCrafting.includes('blobs');
  const showCurtainParallax = resolvedSearchParams?.parallax !== undefined
    ? resolvedSearchParams.parallax === 'true'
    : enabledCrafting.includes('curtain-parallax');
  const showSectionCurves = resolvedSearchParams?.curves !== undefined
    ? resolvedSearchParams.curves === 'true'
    : enabledCrafting.includes('section-curves');

  const hero = home?.hero;
  const businessBasePath = `/${uiHash}/${businessSlug}`;

  const socialProof = home?.socialProof;
  const features = home?.features;
  const spotlight = home?.spotlight;
  const process = home?.process;
  const testimonials = home?.testimonials;
  const ctaBanner = home?.ctaBanner;

  const hasSocialProof = Boolean(socialProof && socialProof.metrics && socialProof.metrics.length > 0);
  const hasFeatures = Boolean(features && features.items && features.items.length > 0);
  const hasSpotlight = Boolean(spotlight && (spotlight.title || spotlight.description || spotlight.mediaUrl));
  const hasProcess = Boolean(process && process.steps && process.steps.length > 0);
  const hasTestimonials = Boolean(testimonials && testimonials.items && testimonials.items.length > 0);
  const hasCtaBanner = Boolean(ctaBanner && (ctaBanner.headline || ctaBanner.subheadline));

  return (
    <div className="flex-1 flex flex-col relative bg-(--background)">
      {/* 1. Dynamic Modular Navbar */}
      <NavbarComponent
        businessName={business.name}
        businessSlug={business.slug}
        uiHash={uiHash}
        headingClass={font.headingClass}
        ButtonComponent={ButtonComponent}
      />

      <main className="flex-1">
        {/* 2. Dynamic Modular Hero (Holds in place when curtain parallax is enabled) */}
        {hero && (
          <SectionWalkUpHold enabled={showCurtainParallax}>
            <HeroComponent
              badgeText={hero.badgeText}
              headline={hero.headline}
              subheadline={hero.subheadline}
              primaryCta={{
                ...hero.primaryCta,
                href: resolveBusinessHref(hero.primaryCta.href, businessBasePath),
              }}
              secondaryCta={
                hero.secondaryCta
                  ? {
                      ...hero.secondaryCta,
                      href: resolveBusinessHref(hero.secondaryCta.href, businessBasePath),
                    }
                  : undefined
              }
              mediaUrl={hero.mediaUrl}
              businessType={business.businessType}
              headingClass={font.headingClass}
              ButtonComponent={ButtonComponent}
            />
          </SectionWalkUpHold>
        )}

        {/* 3. Section Walking Up over Hero with organic curve and elevation shadow */}
        {hasSocialProof && (
          <SectionWalkUpReveal enabled={showCurtainParallax}>
            <div className="relative">
              {/* Seamless wave transition into primary ground (Olive Green) */}
              {showSectionCurves && (
                <SectionDivider
                  variant="organic-wave"
                  fillColor="var(--primary)"
                  height={96}
                />
              )}

              <section className="py-10 lg:py-14 bg-(--primary) relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                  {socialProof?.headline && (
                    <p className="text-xs font-bold uppercase tracking-widest text-(--primary-foreground)/75 text-center">
                      {socialProof.headline}
                    </p>
                  )}

                  {/* Frameless metrics row with delicate hairline dividers */}
                  <MotionStagger
                    staggerDelay={0.08}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 divide-y sm:divide-y-0 sm:divide-x divide-white/15 items-stretch"
                  >
                    {socialProof?.metrics?.map((item, idx) => (
                      <MotionStaggerItem key={idx} className="h-full">
                        <StatCard
                          metric={item.metric}
                          label={item.label}
                          suffix={item.suffix}
                          headingClass={font.headingClass}
                        />
                      </MotionStaggerItem>
                    ))}
                  </MotionStagger>
                </div>

                {/* Exact bottom space matching incoming Features SectionDivider (height 88) */}
                {showSectionCurves && hasFeatures && <SectionBottomSpacer height={88} />}
              </section>
            </div>
          </SectionWalkUpReveal>
        )}

        {/* 4. Features Section (Decoupled Modular Cards) */}
        {hasFeatures && (
          <div className="relative z-10">
            {showSectionCurves && (
              <SectionDivider
                variant="soft-curve"
                fillColor="var(--background)"
                height={88}
                overlap={hasSocialProof}
              />
            )}

            <section id="features" className="py-14 sm:py-16 md:py-20 bg-(--background) scroll-mt-24 relative z-10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
                <MotionFadeUp>
                  <div className="max-w-3xl space-y-4">
                    <h2 className={`text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-(--text) ${font.headingClass}`}>
                      {features?.sectionTitle}
                    </h2>
                    {features?.sectionSubtitle && (
                      <p className="text-base sm:text-lg text-(--muted) leading-relaxed">
                        {features.sectionSubtitle}
                      </p>
                    )}
                  </div>
                </MotionFadeUp>

                <MotionStagger staggerDelay={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch">
                  {features?.items?.map((feat, idx) => (
                    <MotionStaggerItem key={idx} className="h-full">
                      <FeatureCard
                        item={{
                          title: feat.title,
                          description: feat.description,
                          tag: feat.tag,
                          iconName: feat.iconName,
                        }}
                        headingClass={font.headingClass}
                      />
                    </MotionStaggerItem>
                  ))}
                </MotionStagger>
              </div>

              {/* Exact bottom space matching incoming Spotlight SectionDivider (height 96) */}
              {showSectionCurves && hasSpotlight && <SectionBottomSpacer height={96} />}
            </section>
          </div>
        )}

        {/* 5. Spotlight / Featured Showcase Section (Blended with Organic Wave & 3D Blob) */}
        {hasSpotlight && spotlight && (
          <div className="relative z-10">
            {showSectionCurves && (
              <SectionDivider
                variant="layered-peaks"
                fillColor="var(--primary)"
                secondaryColor="var(--accent)"
                height={96}
                overlap
              />
            )}

            {/* 3D Shining Glass Blob */}
            {showBlobs && (
              <div className="absolute -top-8 sm:-top-14 left-2 sm:left-12 z-30 pointer-events-none">
                <GlassBlob3D size="md" shape={1} floatDelay={1.5} floatDuration={7} />
              </div>
            )}

            <section className="py-14 sm:py-16 md:py-20 bg-(--primary) relative z-10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <MotionFadeUp>
                  <div
                    style={{ borderRadius: 'calc(var(--radius) * 1.5)' }}
                    className="p-6 sm:p-12 lg:p-16 bg-(--secondary) text-(--text) border border-white/20 shadow-xl shadow-black/10 grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center"
                  >
                    <div className="space-y-6">
                      <h3 className={`text-2xl sm:text-3xl lg:text-4xl font-bold text-(--text) ${font.headingClass}`}>
                        {spotlight.title}
                      </h3>
                      <p className="text-base text-(--muted) leading-relaxed font-normal">
                        {spotlight.description}
                      </p>

                      {spotlight.highlights && spotlight.highlights.length > 0 && (
                        <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-6 border-t border-(--border)/50 items-stretch">
                          {spotlight.highlights.map((h, i) => (
                            <div key={i} className="flex flex-col justify-between h-full">
                              <p className={`text-lg sm:text-2xl font-bold text-(--text) leading-tight ${font.headingClass}`}>
                                {h.value}
                              </p>
                              <p className="text-[10px] sm:text-[11px] font-semibold text-(--muted) uppercase tracking-wider mt-auto pt-1.5">
                                {h.label}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {spotlight.cta && (
                        <div className="pt-2">
                          <ButtonComponent
                            variant="primary"
                            href={resolveBusinessHref(spotlight.cta.href, businessBasePath)}
                            icon={<ArrowRight className="w-4 h-4" />}
                          >
                            {spotlight.cta.label}
                          </ButtonComponent>
                        </div>
                      )}
                    </div>

                    {/* Spotlight Image Container */}
                    <div className="w-full">
                      <div
                        style={{ borderRadius: 'calc(var(--radius) * 1.25)' }}
                        className="h-60 sm:h-80 md:h-88 border-2 border-white/80 dark:border-white/15 overflow-hidden relative shadow-lg"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={spotlight.mediaUrl?.trim() || getFallbackImage(business.businessType, 'spotlight')}
                          alt={spotlight.title}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                    </div>
                  </div>
                </MotionFadeUp>
              </div>

              {/* Exact bottom space matching incoming Process SectionDivider (height 88) */}
              {showSectionCurves && (hasProcess || hasTestimonials || hasCtaBanner) && (
                <SectionBottomSpacer height={88} />
              )}
            </section>
          </div>
        )}

        {/* 6. Process / How It Works Section (Held in place for Testimonials curtain parallax) */}
        {hasProcess && process && (
          <SectionWalkUpHold
            enabled={showCurtainParallax}
            zIndex={10}
            className="bg-(--background)"
          >
            <div className="relative w-full flex-1 flex flex-col justify-between">
              {showSectionCurves && hasSpotlight && (
                <SectionDivider
                  variant="organic-wave"
                  fillColor="var(--background)"
                  height={88}
                  overlap
                />
              )}

              <section className="py-14 sm:py-16 md:py-20 bg-(--background) relative z-10 w-full flex-1 flex flex-col justify-center">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16 w-full">
                  <MotionFadeUp>
                    <div className="max-w-3xl space-y-4">
                      <h2 className={`text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-(--text) ${font.headingClass}`}>
                        {process.sectionTitle}
                      </h2>
                      {process.sectionSubtitle && (
                        <p className="text-base sm:text-lg text-(--muted) leading-relaxed">
                          {process.sectionSubtitle}
                        </p>
                      )}
                    </div>
                  </MotionFadeUp>

                  <MotionStagger staggerDelay={0.1} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">
                    {process.steps.map((step) => (
                      <MotionStaggerItem key={step.stepNumber} className="h-full">
                        <ProcessStepCard
                          stepNumber={step.stepNumber}
                          title={step.title}
                          description={step.description}
                          headingClass={font.headingClass}
                        />
                      </MotionStaggerItem>
                    ))}
                  </MotionStagger>
                </div>

                {/* Exact bottom space matching incoming Testimonials SectionDivider (height 88) */}
                {showSectionCurves && (hasTestimonials || hasCtaBanner) && (
                  <SectionBottomSpacer height={88} />
                )}
              </section>
            </div>
          </SectionWalkUpHold>
        )}

        {/* 7. Testimonials Section (Walks up smoothly over Process with organic curve & elevation shadow) */}
        {hasTestimonials && testimonials && (
          <SectionWalkUpReveal enabled={showCurtainParallax} zIndex={20}>
            <div className="relative">
              {showSectionCurves && (
                <SectionDivider
                  variant="soft-curve"
                  fillColor="var(--primary)"
                  height={88}
                  overlap
                />
              )}

              <section className="py-14 sm:py-16 md:py-20 bg-(--primary) relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
                  <MotionFadeUp>
                    <div className="max-w-3xl space-y-4">
                      <h2 className={`text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-(--primary-foreground) ${font.headingClass}`}>
                        {testimonials.sectionTitle}
                      </h2>
                      {testimonials.sectionSubtitle && (
                        <p className="text-base sm:text-lg text-(--primary-foreground)/80 leading-relaxed font-normal">
                          {testimonials.sectionSubtitle}
                        </p>
                      )}
                    </div>
                  </MotionFadeUp>

                  <MotionStagger staggerDelay={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch">
                    {testimonials.items.map((item, idx) => (
                      <MotionStaggerItem key={idx} className="h-full">
                        <TestimonialCard
                          authorName={item.authorName}
                          roleOrCompany={item.roleOrCompany}
                          rating={item.rating}
                          quote={item.quote}
                          headingClass={font.headingClass}
                        />
                      </MotionStaggerItem>
                    ))}
                  </MotionStagger>
                </div>

                {/* Exact bottom space matching incoming CTA Banner SectionDivider (height 88) */}
                {showSectionCurves && (hasCtaBanner || true) && <SectionBottomSpacer height={88} />}
              </section>
            </div>
          </SectionWalkUpReveal>
        )}

        {/* 8. High-Impact CTA Banner (Organic Statement with 3D Blob & Wave to Footer) */}
        {hasCtaBanner && ctaBanner && (
          <div className="relative z-20">
            {showSectionCurves && (
              <SectionDivider
                variant="organic-wave"
                fillColor="var(--background)"
                height={88}
                overlap
              />
            )}

            <section className="py-14 sm:py-16 md:py-20 bg-(--background) relative z-10">
              {/* 3D Shining Glass Blob positioned above CTA Banner */}
              {showBlobs && (
                <div className="absolute -top-10 sm:-top-20 left-3 sm:left-16 z-30 pointer-events-none">
                  <GlassBlob3D size="lg" shape={3} floatDelay={2} floatDuration={9} />
                </div>
              )}

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <MotionFadeUp>
                  <div
                    style={{ borderRadius: 'calc(var(--radius) * 1.75)' }}
                    className="p-10 sm:p-16 lg:p-20 bg-(--primary) text-(--primary-foreground) text-center space-y-6 shadow-2xl shadow-(--primary)/25 relative overflow-hidden"
                  >
                    {/* Ambient inner radial highlights */}
                    <div
                      aria-hidden="true"
                      className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
                      style={{ background: 'var(--accent)' }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-25 pointer-events-none"
                      style={{ background: 'var(--secondary)' }}
                    />

                    <h2 className={`text-3xl sm:text-5xl font-bold tracking-tight max-w-3xl mx-auto leading-tight relative z-10 ${font.headingClass}`}>
                      {ctaBanner.headline}
                    </h2>
                    {ctaBanner.subheadline && (
                      <p className="text-base sm:text-lg opacity-90 max-w-2xl mx-auto leading-relaxed relative z-10">
                        {ctaBanner.subheadline}
                      </p>
                    )}
                    {ctaBanner.primaryCta && (
                      <div className="pt-4 relative z-10">
                        <ButtonComponent
                          variant="secondary"
                          href={resolveBusinessHref(ctaBanner.primaryCta.href, businessBasePath)}
                          icon={<ArrowRight className="w-4 h-4" />}
                        >
                          {ctaBanner.primaryCta.label}
                        </ButtonComponent>
                      </div>
                    )}
                  </div>
                </MotionFadeUp>
              </div>

              {/* Exact bottom space matching incoming Footer SectionDivider (height 88) */}
              {showSectionCurves && <SectionBottomSpacer height={88} />}
            </section>
          </div>
        )}

        {/* Organic Wave Transition into the Footer */}
        {showSectionCurves && (
          <div className="relative z-30">
            <SectionDivider
              variant="organic-wave"
              fillColor="var(--surface-contrast)"
              height={88}
              overlap
            />
          </div>
        )}
      </main>

      {/* 9. Dynamic Modular Footer */}
      <div className="relative z-30">
        <FooterComponent
          businessName={business.name}
          tagline={business.tagline}
          category={business.category}
          contact={business.contact}
          businessSlug={business.slug}
          uiHash={uiHash}
          headingClass={font.headingClass}
        />
      </div>
    </div>
  );
}
