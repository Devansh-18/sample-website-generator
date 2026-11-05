import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BusinessService } from '@/lib/services/business.service';
import { BusinessContent } from '@/lib/contracts/business.contract';
import { decodeUiHash } from '@/lib/ui-hash';
import { getFontByIndex } from '@/lib/registries/fonts';
import {
  getNavbarByIndex,
  getHeroByIndex,
  getCardByIndex,
  getFooterByIndex,
  getButtonByIndex,
} from '@/lib/registries';
import { constructMetadata } from '@/lib/config/site';
import { StatCard } from '@/components/atoms/StatCard';
import { ProcessStepCard } from '@/components/atoms/ProcessStepCard';
import { TestimonialCard } from '@/components/atoms/TestimonialCard';
import { MotionFadeUp } from '@/components/motion/MotionFadeUp';
import { MotionStagger, MotionStaggerItem } from '@/components/motion/MotionStagger';
import { ArrowRight } from 'lucide-react';
import { getFallbackImage } from '@/lib/media/fallback';

interface PageProps {
  params: Promise<{
    uiHash: string;
    businessSlug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { businessSlug } = await params;
  try {
    const business = await BusinessService.getBusinessBySlug(businessSlug);
    const content = (business.content || {}) as BusinessContent;
    return constructMetadata({
      title: `${business.name} | ${content.identity?.tagline || 'Official Website'}`,
      description:
        content.home?.hero?.subheadline ||
        content.identity?.tagline ||
        `Official website preview for ${business.name}.`,
    });
  } catch {
    return constructMetadata({
      title: 'Business Not Found',
      noIndex: true,
    });
  }
}

export default async function BusinessHomePage({ params }: PageProps) {
  const { uiHash, businessSlug } = await params;

  let business;
  try {
    business = await BusinessService.getBusinessBySlug(businessSlug);
  } catch {
    notFound();
  }

  // Decode UI Hash to resolve orthogonal component and design selections
  const indices = decodeUiHash(uiHash);
  const font = getFontByIndex(indices.fontIndex);
  const NavbarComponent = getNavbarByIndex(indices.navbarIndex);
  const HeroComponent = getHeroByIndex(indices.heroIndex);
  const CardComponent = getCardByIndex(indices.servicesIndex);
  const FooterComponent = getFooterByIndex(indices.footerIndex);
  const ButtonComponent = getButtonByIndex(indices.buttonIndex);

  const content = (business.content || {}) as BusinessContent;
  const home = content.home;

  const hero = home?.hero || {
    headline: `Welcome to ${business.name}`,
    subheadline: content.identity?.tagline || 'Discover our services, curated quality, and exceptional experience.',
    primaryCta: { label: 'Explore Details', href: '#features' },
    secondaryCta: { label: 'Contact Us', href: `/${uiHash}/${businessSlug}/contact` },
  };

  const socialProof = home?.socialProof;
  const features = home?.features;
  const spotlight = home?.spotlight;
  const process = home?.process;
  const testimonials = home?.testimonials;
  const ctaBanner = home?.ctaBanner;

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden">
      {/* 1. Dynamic Modular Navbar */}
      <NavbarComponent
        businessName={business.name}
        businessSlug={business.slug}
        uiHash={uiHash}
        headingClass={font.headingClass}
        ButtonComponent={ButtonComponent}
      />

      <main className="flex-1">
        {/* 2. Dynamic Modular Hero */}
        <HeroComponent
          badgeText={hero.badgeText}
          headline={hero.headline}
          subheadline={hero.subheadline}
          primaryCta={hero.primaryCta}
          secondaryCta={hero.secondaryCta}
          mediaUrl={hero.mediaUrl}
          businessType={business.businessType}
          headingClass={font.headingClass}
          ButtonComponent={ButtonComponent}
        />

        {/* 3. Trust & Social Proof Section */}
        {socialProof && socialProof.metrics && socialProof.metrics.length > 0 && (
          <section className="py-16 bg-(--card-bg) border-y border-(--border)">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              {socialProof.headline && (
                <p className="text-xs font-bold uppercase tracking-widest text-(--muted) text-center">
                  {socialProof.headline}
                </p>
              )}

              <MotionStagger staggerDelay={0.08} className="grid grid-cols-2 md:grid-cols-4 gap-6 items-stretch">
                {socialProof.metrics.map((item, idx) => (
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
          </section>
        )}

        {/* 4. Features Section (Decoupled Modular Cards) */}
        {features && features.items && features.items.length > 0 && (
          <section id="features" className="py-24 md:py-32 bg-(--background) scroll-mt-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              <MotionFadeUp>
                <div className="max-w-3xl space-y-4">
                  <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-(--text) ${font.headingClass}`}>
                    {features.sectionTitle}
                  </h2>
                  {features.sectionSubtitle && (
                    <p className="text-base sm:text-lg text-(--muted) leading-relaxed">
                      {features.sectionSubtitle}
                    </p>
                  )}
                </div>
              </MotionFadeUp>

              <MotionStagger staggerDelay={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                {features.items.map((feat, idx) => (
                  <MotionStaggerItem key={idx} className="h-full">
                    <CardComponent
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
          </section>
        )}

        {/* 5. Spotlight / Featured Showcase Section */}
        {spotlight && (
          <section className="py-24 bg-(--card-bg) border-y border-(--border)">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <MotionFadeUp>
                <div
                  style={{ borderRadius: 'var(--radius)' }}
                  className="p-8 sm:p-12 lg:p-16 bg-(--background) border border-(--border) shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
                >
                  <div className="space-y-6">
                    <h3 className={`text-2xl sm:text-3xl lg:text-4xl font-bold text-(--text) ${font.headingClass}`}>
                      {spotlight.title}
                    </h3>
                    <p className="text-base text-(--muted) leading-relaxed">
                      {spotlight.description}
                    </p>

                    {spotlight.highlights && spotlight.highlights.length > 0 && (
                      <div className="grid grid-cols-3 gap-4 pt-6 border-t border-(--border)/60">
                        {spotlight.highlights.map((h, i) => (
                          <div key={i} className="space-y-1">
                            <p className={`text-xl sm:text-2xl font-bold text-(--text) ${font.headingClass}`}>{h.value}</p>
                            <p className="text-[11px] font-semibold text-(--muted) uppercase tracking-wider">{h.label}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {spotlight.cta && (
                      <div className="pt-2">
                        <ButtonComponent
                          variant="primary"
                          href={spotlight.cta.href}
                          icon={<ArrowRight className="w-3.5 h-3.5" />}
                        >
                          {spotlight.cta.label}
                        </ButtonComponent>
                      </div>
                    )}
                  </div>

                  {/* Spotlight Image Container */}
                  <div
                    style={{ borderRadius: 'var(--radius)' }}
                    className="h-72 sm:h-88 border border-(--border) overflow-hidden relative shadow-sm"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={spotlight.mediaUrl || getFallbackImage(business.businessType, 'spotlight')}
                      alt={spotlight.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
              </MotionFadeUp>
            </div>
          </section>
        )}

        {/* 6. Process / How It Works Section */}
        {process && process.steps && process.steps.length > 0 && (
          <section className="py-24 md:py-32 bg-(--background)">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              <MotionFadeUp>
                <div className="max-w-3xl space-y-4">
                  <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-(--text) ${font.headingClass}`}>
                    {process.sectionTitle}
                  </h2>
                  {process.sectionSubtitle && (
                    <p className="text-base sm:text-lg text-(--muted) leading-relaxed">
                      {process.sectionSubtitle}
                    </p>
                  )}
                </div>
              </MotionFadeUp>

              <MotionStagger staggerDelay={0.1} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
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
          </section>
        )}

        {/* 7. Testimonials Section */}
        {testimonials && testimonials.items && testimonials.items.length > 0 && (
          <section className="py-24 md:py-32 bg-(--card-bg) border-y border-(--border)">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              <MotionFadeUp>
                <div className="max-w-3xl space-y-4">
                  <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-(--text) ${font.headingClass}`}>
                    {testimonials.sectionTitle}
                  </h2>
                  {testimonials.sectionSubtitle && (
                    <p className="text-base sm:text-lg text-(--muted) leading-relaxed">
                      {testimonials.sectionSubtitle}
                    </p>
                  )}
                </div>
              </MotionFadeUp>

              <MotionStagger staggerDelay={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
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
          </section>
        )}

        {/* 8. High-Impact CTA Banner (Pre-footer) */}
        {ctaBanner && (
          <section className="py-20 md:py-28 bg-(--background)">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <MotionFadeUp>
                <div
                  style={{ borderRadius: 'var(--radius)' }}
                  className="p-10 sm:p-16 lg:p-20 bg-(--primary) text-(--primary-foreground) text-center space-y-6 shadow-xl relative overflow-hidden"
                >
                  <h2 className={`text-3xl sm:text-5xl font-bold tracking-tight max-w-3xl mx-auto leading-tight ${font.headingClass}`}>
                    {ctaBanner.headline}
                  </h2>
                  {ctaBanner.subheadline && (
                    <p className="text-base sm:text-lg opacity-90 max-w-2xl mx-auto leading-relaxed">
                      {ctaBanner.subheadline}
                    </p>
                  )}
                  {ctaBanner.primaryCta && (
                    <div className="pt-4">
                      <ButtonComponent
                        variant="secondary"
                        href={ctaBanner.primaryCta.href}
                        icon={<ArrowRight className="w-4 h-4" />}
                      >
                        {ctaBanner.primaryCta.label}
                      </ButtonComponent>
                    </div>
                  )}
                </div>
              </MotionFadeUp>
            </div>
          </section>
        )}
      </main>

      {/* 9. Dynamic Modular Footer */}
      <FooterComponent
        businessName={business.name}
        tagline={content.identity?.tagline}
        category={content.identity?.category}
        contact={content.contact}
        businessSlug={business.slug}
        uiHash={uiHash}
        headingClass={font.headingClass}
      />
    </div>
  );
}
