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
  getCatalogByIndex,
} from '@/lib/registries';
import { constructMetadata } from '@/lib/config/site';
import { MotionFadeUp } from '@/components/motion/MotionFadeUp';
import { ArrowLeft } from 'lucide-react';

interface CatalogPageProps {
  params: Promise<{
    uiHash: string;
    businessSlug: string;
  }>;
}

export async function generateMetadata({ params }: CatalogPageProps): Promise<Metadata> {
  const { businessSlug } = await params;
  try {
    const { business } = await BusinessService.getCatalogPageData(businessSlug);
    return constructMetadata({
      title: `Our Catalog | ${business.name}`,
      description:
        business.tagline ||
        `Browse the curated product and service catalog for ${business.name}.`,
    });
  } catch {
    return constructMetadata({
      title: 'Business Not Found',
      noIndex: true,
    });
  }
}

export default async function BusinessCatalogPage({ params }: CatalogPageProps) {
  const { uiHash, businessSlug } = await params;

  let pageData;
  try {
    pageData = await BusinessService.getCatalogPageData(businessSlug);
  } catch {
    notFound();
  }

  const { business, catalog } = pageData;

  const indices = decodeUiHash(uiHash);
  const font = getFontByIndex(indices.fontIndex);
  const NavbarComponent = getNavbarByIndex(indices.navbarIndex);
  const FooterComponent = getFooterByIndex(indices.footerIndex);
  const ButtonComponent = getButtonByIndex(indices.buttonIndex);
  const CatalogComponent = getCatalogByIndex(indices.catalogIndex ?? 0);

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

      {/* Ambient background accents */}
      <div className="absolute top-12 right-1/4 -z-10 pointer-events-none">
        <div
          className="w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{ background: 'var(--primary)' }}
        />
      </div>
      <div className="absolute top-28 left-8 -z-10 pointer-events-none">
        <div
          className="w-80 h-80 rounded-full blur-3xl opacity-25"
          style={{ background: 'var(--accent)' }}
        />
      </div>

      <main className="flex-1 pt-20 pb-16 sm:pt-24 sm:pb-20 md:pt-28 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
          {/* Top Row: Return Link & Page Intro */}
          <MotionFadeUp>
            <div className="space-y-6">
              <Link
                href={`/${uiHash}/${businessSlug}`}
                className="inline-flex items-center space-x-2 text-xs font-semibold text-(--muted) hover:text-(--accent) transition-colors py-1 group"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                <span>Return to Home</span>
              </Link>

              <div className="max-w-3xl space-y-4">
                <h1
                  className={`text-4xl sm:text-6xl font-extrabold text-(--text) tracking-tight leading-[1.08] ${font.headingClass}`}
                >
                  Our Curated Catalog
                </h1>
                <p className="text-base sm:text-xl text-(--muted) leading-relaxed font-normal">
                  {business.tagline ||
                    `Discover our offerings, tailored specifications, and pricing designed with transparency.`}
                </p>
              </div>
            </div>
          </MotionFadeUp>

          {/* Configurable Catalog Component */}
          <CatalogComponent
            catalog={catalog}
            headingClass={font.headingClass}
            businessName={business.name}
          />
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

