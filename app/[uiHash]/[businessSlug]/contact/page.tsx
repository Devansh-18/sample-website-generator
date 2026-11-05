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
import { ContactForm } from '@/components/preview/ContactForm';
import { MotionFadeUp } from '@/components/motion/MotionFadeUp';
import { ArrowLeft } from 'lucide-react';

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
      title: `Contact ${business.name}`,
      description:
        content.contactPage?.subheadline ||
        content.identity?.tagline ||
        `Get in touch with ${business.name} for inquiries and appointments.`,
    });
  } catch {
    return constructMetadata({
      title: 'Business Not Found',
      noIndex: true,
    });
  }
}

export default async function BusinessContactPage({ params }: SubPageProps) {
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
  const contactPage = content.contactPage;
  const contact = content.contact;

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

      <main className="flex-1 pt-24 pb-16 sm:pt-28 sm:pb-20 md:pt-30 md:pb-24 bg-(--background)">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Row: Return Link (Placed above the columns so form aligns with the headline) */}
          <div className="mb-6 sm:mb-8">
            <Link
              href={`/${uiHash}/${businessSlug}`}
              className="inline-flex items-center space-x-2 text-xs font-semibold text-(--muted) hover:text-(--accent) transition-colors py-1 group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Return to Home</span>
            </Link>
          </div>

          {/* Two-Column Responsive Layout: Top baseline of content and form card are horizontally aligned */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Column: Authentic Page Content */}
            <div className="lg:col-span-5 space-y-4">
              <MotionFadeUp>
                <div className="space-y-4">
                  <h1 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold text-(--text) tracking-tight leading-[1.12] ${font.headingClass}`}>
                    {contactPage?.headline || 'Let’s Start a Conversation'}
                  </h1>

                  {contactPage?.subheadline && (
                    <p className="text-base sm:text-lg text-(--muted) leading-relaxed font-normal">
                      {contactPage.subheadline}
                    </p>
                  )}
                </div>
              </MotionFadeUp>
            </div>

            {/* Right Column: Contact Form Card */}
            <div className="lg:col-span-7">
              <MotionFadeUp delay={0.08}>
                <div
                  style={{ borderRadius: 'var(--radius)' }}
                  className="p-6 sm:p-9 bg-(--card-bg) border border-(--border) shadow-xs space-y-6"
                >
                  <div className="space-y-1 pb-4 border-b border-(--border)/60">
                    <h3 className={`text-xl sm:text-2xl font-bold text-(--text) ${font.headingClass}`}>
                      Send a Message
                    </h3>
                    <p className="text-xs sm:text-sm text-(--muted)">
                      Please fill out your parameters below. Our team will respond promptly.
                    </p>
                  </div>

                  <ContactForm
                    businessSlug={business.slug}
                    buttonLabel={contactPage?.inquiryButtonLabel || 'Submit Inquiry'}
                    headingClass={font.headingClass}
                    ButtonComponent={ButtonComponent}
                  />
                </div>
              </MotionFadeUp>
            </div>
          </div>
        </div>
      </main>

      {/* Dynamic Modular Footer */}
      <FooterComponent
        businessName={business.name}
        tagline={content.identity?.tagline}
        category={content.identity?.category}
        contact={contact}
        businessSlug={business.slug}
        uiHash={uiHash}
        headingClass={font.headingClass}
      />
    </div>
  );
}
