import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { BusinessService } from '@/lib/services/business.service';
import { decodeUiHash } from '@/lib/ui-hash';
import { getFontByIndex } from '@/lib/registries/fonts';
import {
  getNavbarByIndex,
  getFooterByIndex,
  getButtonByIndex,
  getCardSuiteByIndex,
  maskToCraftingIds,
} from '@/lib/registries';
import { constructMetadata } from '@/lib/config/site';
import { MotionFadeUp } from '@/components/motion/MotionFadeUp';
import { MotionStagger, MotionStaggerItem } from '@/components/motion/MotionStagger';
import { SectionDivider } from '@/components/crafting/SectionDivider';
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
    const { business, about } = await BusinessService.getAboutPageData(businessSlug);
    return constructMetadata({
      title: `About ${business.name} | Heritage & Vision`,
      description:
        about?.hero?.missionStatement ||
        business.tagline ||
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

  let pageData;
  try {
    pageData = await BusinessService.getAboutPageData(businessSlug);
  } catch {
    notFound();
  }

  const { business, about } = pageData;

  const indices = decodeUiHash(uiHash);
  const font = getFontByIndex(indices.fontIndex);
  const NavbarComponent = getNavbarByIndex(indices.navbarIndex);
  const FooterComponent = getFooterByIndex(indices.footerIndex);
  const ButtonComponent = getButtonByIndex(indices.buttonIndex);
  const {
    PillarCard,
    StatCard,
    TeamMemberCard,
  } = getCardSuiteByIndex(indices.servicesIndex);

  const enabledCrafting = maskToCraftingIds(indices.craftingMask);
  const showSectionCurves = enabledCrafting.includes('section-curves');

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-(--background)">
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
        <section className="relative pt-20 pb-16 sm:pt-24 sm:pb-20 md:pt-28 md:pb-24 bg-(--background)">
          {/* Ambient radial highlights */}
          <div className="absolute top-0 right-1/4 -z-10 pointer-events-none">
            <div
              className="w-96 h-96 rounded-full blur-3xl opacity-20"
              style={{ background: 'var(--primary)' }}
            />
          </div>
          <div className="absolute top-24 left-8 -z-10 pointer-events-none">
            <div
              className="w-80 h-80 rounded-full blur-3xl opacity-25"
              style={{ background: 'var(--accent)' }}
            />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <MotionFadeUp>
              <div className="max-w-4xl space-y-6">
                <Link
                  href={`/${uiHash}/${businessSlug}`}
                  className="inline-flex items-center space-x-2 text-xs font-semibold text-(--muted) hover:text-(--accent) transition-colors py-1 group"
                >
                  <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                  <span>Return to Home</span>
                </Link>

                <h1 className={`text-4xl sm:text-6xl lg:text-7xl font-extrabold text-(--text) tracking-tight leading-[1.08] ${font.headingClass}`}>
                  {about?.hero?.headline}
                </h1>

                {about?.hero?.missionStatement && (
                  <p className="text-lg sm:text-2xl text-(--muted) leading-relaxed font-normal max-w-3xl">
                    {about.hero.missionStatement}
                  </p>
                )}
              </div>
            </MotionFadeUp>
          </div>
        </section>

        {/* 3. Core Values / Principles (Olive Green Ground with White Pillar Cards) */}
        {about?.values && about.values.pillars && about.values.pillars.length > 0 && (
          <div className="relative">
            {showSectionCurves && (
              <SectionDivider
                variant="layered-peaks"
                fillColor="var(--primary)"
                secondaryColor="var(--secondary)"
                height={88}
              />
            )}

            <section className="py-20 md:py-28 bg-(--primary) relative z-10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
                  <MotionFadeUp>
                    <div className="max-w-3xl space-y-3">
                      <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-bold text-(--primary-foreground) ${font.headingClass}`}>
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
          </div>
        )}

        {/* 4. Impact Numbers & Statistics (Base Canvas Ground) */}
        {about?.impactStats && about.impactStats.stats && about.impactStats.stats.length > 0 && (
          <div className="relative z-10">
            {showSectionCurves && (
              <SectionDivider
                variant="soft-curve"
                fillColor="var(--background)"
                height={88}
                overlap
              />
            )}

            <section className="py-20 md:py-28 bg-(--background)">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                <MotionFadeUp>
                  <div className="text-center max-w-2xl mx-auto space-y-2">
                    <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-bold text-(--text) ${font.headingClass}`}>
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
                        onPrimary={false}
                      />
                    </MotionStaggerItem>
                  ))}
                </MotionStagger>
              </div>
            </section>
          </div>
        )}

        {/* 5. Team / Founders Section (Olive Green Ground with White Team Cards) */}
        {about?.team && about.team.members && about.team.members.length > 0 && (
          <div className="relative z-10">
            {showSectionCurves && (
              <SectionDivider
                variant="layered-peaks"
                fillColor="var(--primary)"
                secondaryColor="var(--secondary)"
                height={96}
                overlap
              />
            )}

            <section className="py-20 md:py-28 bg-(--primary) relative z-10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
                  <MotionFadeUp>
                    <div className="max-w-3xl space-y-3">
                      <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-bold text-(--primary-foreground) ${font.headingClass}`}>
                        {about.team.sectionTitle || 'Leadership & Stewardship'}
                      </h2>
                      {about.team.sectionSubtitle && (
                        <p className="text-base text-(--primary-foreground)/80 leading-relaxed font-normal">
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
          </div>
        )}

        {/* 6. High-Impact CTA Banner */}
        <div className="relative z-10">
          {showSectionCurves && (
            <SectionDivider
              variant="soft-curve"
              fillColor="var(--background)"
              height={88}
              overlap
            />
          )}

          <section className="py-20 md:py-28 bg-(--background) relative">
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
                  Ready to Start Your Project?
                </h2>

                <p className="text-base sm:text-lg text-(--primary-foreground)/85 max-w-xl mx-auto relative z-10 font-normal">
                  Connect with our studio directors to discuss your parameters, site specifics, and project vision.
                </p>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
                  <ButtonComponent
                    variant="secondary"
                    href={`/${uiHash}/${businessSlug}/contact`}
                    icon={<ArrowRight className="w-4 h-4" />}
                  >
                    Contact Our Studio
                  </ButtonComponent>
                </div>
              </div>
            </MotionFadeUp>
          </div>
        </section>
        </div>
      </main>

      {/* Dynamic Modular Footer */}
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
  );
}
