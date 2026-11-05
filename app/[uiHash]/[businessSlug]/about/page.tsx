import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { BusinessService } from '@/lib/services/business.service';
import { BusinessContent } from '@/lib/contracts/business.contract';
import { decodeUiHash } from '@/lib/ui-hash';
import { getFontByIndex } from '@/lib/registries/fonts';
import { getNavbarByIndex, getFooterByIndex, getButtonByIndex } from '@/lib/registries';
import { constructMetadata } from '@/lib/config/site';
import { PillarCard } from '@/components/atoms/PillarCard';
import { StatCard } from '@/components/atoms/StatCard';
import { TeamMemberCard } from '@/components/atoms/TeamMemberCard';
import { MotionFadeUp } from '@/components/motion/MotionFadeUp';
import { MotionStagger, MotionStaggerItem } from '@/components/motion/MotionStagger';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface SubPageProps {
  params: Promise<{
    uiHash: string;
    businessSlug: string;
  }>;
}

export async function generateMetadata({ params }: SubPageProps): Promise<Metadata> {
  const { businessSlug } = await params;
  try {
    const business = await BusinessService.getBusinessBySlug(businessSlug);
    const content = (business.content || {}) as BusinessContent;
    return constructMetadata({
      title: `About ${business.name} | Heritage & Vision`,
      description:
        content.about?.hero?.missionStatement ||
        content.identity?.tagline ||
        `Learn more about ${business.name}, our core values, and dedication to excellence.`,
    });
  } catch {
    return constructMetadata({
      title: 'Business Not Found',
      noIndex: true,
    });
  }
}

export default async function BusinessAboutPage({ params }: SubPageProps) {
  const { uiHash, businessSlug } = await params;

  let business;
  try {
    business = await BusinessService.getBusinessBySlug(businessSlug);
  } catch {
    notFound();
  }

  const indices = decodeUiHash(uiHash);
  const font = getFontByIndex(indices.fontIndex);
  const NavbarComponent = getNavbarByIndex(indices.navbarIndex);
  const FooterComponent = getFooterByIndex(indices.footerIndex);
  const ButtonComponent = getButtonByIndex(indices.buttonIndex);

  const content = (business.content || {}) as BusinessContent;
  const about = content.about;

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
        {/* 2. Narrative Hero (Mission Statement & Brand Origin) */}
        <section className="pt-24 pb-14 sm:pt-28 sm:pb-18 md:pt-30 md:pb-20 bg-(--background)">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <MotionFadeUp>
              <div className="max-w-4xl space-y-6">
                <Link
                  href={`/${uiHash}/${businessSlug}`}
                  className="inline-flex items-center space-x-1.5 text-xs text-(--muted) hover:text-(--text) transition-colors py-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Return to Home</span>
                </Link>

                <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-bold text-(--text) tracking-tight leading-[1.12] ${font.headingClass}`}>
                  {about?.hero?.headline || `About ${business.name}`}
                </h1>

                {about?.hero?.missionStatement && (
                  <p className="text-lg sm:text-xl text-(--muted) leading-relaxed font-normal">
                    {about.hero.missionStatement}
                  </p>
                )}
              </div>
            </MotionFadeUp>
          </div>
        </section>

        {/* 3. Core Values / Principles */}
        {about?.values && about.values.pillars && about.values.pillars.length > 0 && (
          <section className="py-20 md:py-28 bg-(--card-bg) border-y border-(--border)">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              <MotionFadeUp>
                <div className="max-w-3xl space-y-3">
                  <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-bold text-(--text) ${font.headingClass}`}>
                    {about.values.sectionTitle || 'Our Core Principles'}
                  </h2>
                </div>
              </MotionFadeUp>

              <MotionStagger staggerDelay={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                {about.values.pillars.map((pillar, idx) => (
                  <MotionStaggerItem key={idx} className="h-full">
                    <PillarCard
                      title={pillar.title}
                      description={pillar.description}
                      iconName={pillar.iconName}
                      headingClass={font.headingClass}
                    />
                  </MotionStaggerItem>
                ))}
              </MotionStagger>
            </div>
          </section>
        )}

        {/* 4. Impact Numbers & Statistics */}
        {about?.impactStats && about.impactStats.stats && about.impactStats.stats.length > 0 && (
          <section className="py-20 bg-(--background)">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              <MotionFadeUp>
                <div className="text-center max-w-2xl mx-auto space-y-2">
                  <h2 className={`text-3xl sm:text-4xl font-bold text-(--text) ${font.headingClass}`}>
                    Our Track Record
                  </h2>
                </div>
              </MotionFadeUp>

              <MotionStagger staggerDelay={0.1} className="grid grid-cols-1 sm:grid-cols-3 gap-8 items-stretch">
                {about.impactStats.stats.map((stat, idx) => (
                  <MotionStaggerItem key={idx} className="h-full">
                    <StatCard
                      metric={stat.value}
                      label={stat.label}
                      description={stat.description}
                      headingClass={font.headingClass}
                    />
                  </MotionStaggerItem>
                ))}
              </MotionStagger>
            </div>
          </section>
        )}

        {/* 5. Team / Founders Section */}
        {about?.team && about.team.members && about.team.members.length > 0 && (
          <section className="py-20 md:py-28 bg-(--card-bg) border-y border-(--border)">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              <MotionFadeUp>
                <div className="max-w-3xl space-y-3">
                  <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-bold text-(--text) ${font.headingClass}`}>
                    {about.team.sectionTitle || 'Leadership'}
                  </h2>
                  {about.team.sectionSubtitle && (
                    <p className="text-base text-(--muted) leading-relaxed">
                      {about.team.sectionSubtitle}
                    </p>
                  )}
                </div>
              </MotionFadeUp>

              <MotionStagger staggerDelay={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                {about.team.members.map((member, idx) => (
                  <MotionStaggerItem key={idx} className="h-full">
                    <TeamMemberCard
                      name={member.name}
                      role={member.role}
                      bio={member.bio}
                      headingClass={font.headingClass}
                    />
                  </MotionStaggerItem>
                ))}
              </MotionStagger>
            </div>
          </section>
        )}

        {/* 6. Connect CTA Banner */}
        <section className="py-20 bg-(--background)">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <MotionFadeUp>
              <div
                style={{ borderRadius: 'var(--radius)' }}
                className="p-10 sm:p-14 bg-(--secondary) border border-(--border) flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm"
              >
                <div className="space-y-2">
                  <h3 className={`text-2xl sm:text-3xl font-bold text-(--text) ${font.headingClass}`}>
                    Ready to work together?
                  </h3>
                  <p className="text-sm text-(--muted)">
                    Get in touch with our team to discuss your next project or requirement.
                  </p>
                </div>

                <ButtonComponent
                  variant="primary"
                  href={`/${uiHash}/${businessSlug}/contact`}
                  icon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Contact Us
                </ButtonComponent>
              </div>
            </MotionFadeUp>
          </div>
        </section>
      </main>

      {/* Dynamic Modular Footer */}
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
