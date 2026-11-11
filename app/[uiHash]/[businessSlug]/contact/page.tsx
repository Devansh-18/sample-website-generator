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
} from '@/lib/registries';
import { ContactCoordinateView } from '@/components/cards/views/ContactCoordinateView';
import { constructMetadata } from '@/lib/config/site';
import { ContactForm } from '@/components/preview/ContactForm';
import { MotionFadeUp } from '@/components/motion/MotionFadeUp';
import { ArrowLeft, Mail, Phone, MapPin, Clock } from 'lucide-react';

interface SubPageProps {
  params: Promise<{
    uiHash: string;
    businessSlug: string;
  }>;
}

export async function generateMetadata({ params }: SubPageProps): Promise<Metadata> {
  const { businessSlug } = await params;
  try {
    const { business } = await BusinessService.getContactPageData(businessSlug);
    return constructMetadata({
      title: `Contact ${business.name}`,
      description:
        business.tagline ||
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

  let pageData;
  try {
    pageData = await BusinessService.getContactPageData(businessSlug);
  } catch {
    notFound();
  }

  const { business } = pageData;

  const indices = decodeUiHash(uiHash);
  const font = getFontByIndex(indices.fontIndex);
  const NavbarComponent = getNavbarByIndex(indices.navbarIndex);
  const FooterComponent = getFooterByIndex(indices.footerIndex);
  const ButtonComponent = getButtonByIndex(indices.buttonIndex);
  const { Shell: CardShell } = getCardSuiteByIndex(indices.servicesIndex);
  const contact = business.contact;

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

      {/* Ambient radial highlights */}
      <div className="absolute top-16 right-1/4 -z-10 pointer-events-none">
        <div
          className="w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{ background: 'var(--primary)' }}
        />
      </div>
      <div className="absolute top-36 left-8 -z-10 pointer-events-none">
        <div
          className="w-80 h-80 rounded-full blur-3xl opacity-25"
          style={{ background: 'var(--accent)' }}
        />
      </div>

      <main className="flex-1 pt-20 pb-16 sm:pt-24 sm:pb-20 md:pt-28 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Row: Return Link */}
          <div className="mb-6 sm:mb-8">
            <Link
              href={`/${uiHash}/${businessSlug}`}
              className="inline-flex items-center space-x-2 text-xs font-semibold text-(--muted) hover:text-(--accent) transition-colors py-1 group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Return to Home</span>
            </Link>
          </div>

          {/* Two-Column Responsive Balanced Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Direct Coordinates & Narrative */}
            <div className="lg:col-span-6 space-y-6">
              <MotionFadeUp>
                <div className="space-y-4">
                  <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-extrabold text-(--text) tracking-tight leading-[1.08] ${font.headingClass}`}>
                    Let’s Start a Conversation
                  </h1>

                  <p className="text-base sm:text-lg text-(--muted) leading-relaxed font-normal">
                    Whether you’re planning a flagship project, bespoke collaboration, or have questions about our services, our team is ready to connect.
                  </p>
                </div>
              </MotionFadeUp>

              {/* Coordinates Cards: Configured CardShell 2x2 Grid */}
              <MotionFadeUp delay={0.12}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  {contact?.email && (
                    <CardShell className="p-4 sm:p-5">
                      <ContactCoordinateView icon={Mail} label="Email Studio">
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-xs sm:text-sm font-semibold text-(--text) hover:text-(--accent) transition-colors truncate block mt-0.5"
                        >
                          {contact.email}
                        </a>
                      </ContactCoordinateView>
                    </CardShell>
                  )}

                  {contact?.phone && (
                    <CardShell className="p-4 sm:p-5">
                      <ContactCoordinateView icon={Phone} label="Direct Line">
                        <a
                          href={`tel:${contact.phone}`}
                          className="text-xs sm:text-sm font-semibold text-(--text) hover:text-(--accent) transition-colors truncate block mt-0.5"
                        >
                          {contact.phone}
                        </a>
                      </ContactCoordinateView>
                    </CardShell>
                  )}

                  {contact?.address && (
                    <CardShell className="p-4 sm:p-5">
                      <ContactCoordinateView icon={MapPin} label="Office Location">
                        <p className="text-xs sm:text-sm font-semibold text-(--text) leading-snug mt-0.5">
                          {[contact.address.street, contact.address.city, contact.address.state].filter(Boolean).join(', ')}
                        </p>
                      </ContactCoordinateView>
                    </CardShell>
                  )}

                  {contact?.hours && contact.hours.length > 0 && (
                    <CardShell className="p-4 sm:p-5">
                      <ContactCoordinateView icon={Clock} label="Studio Hours">
                        <div className="space-y-0.5 text-xs text-(--text) mt-0.5">
                          {contact.hours.map((h, i) => (
                            <div key={i} className="flex items-center justify-between gap-2">
                              <span className="font-medium text-(--muted)">{h.day}</span>
                              <span className="font-semibold text-right">{h.isClosed ? 'Closed' : `${h.open} - ${h.close}`}</span>
                            </div>
                          ))}
                        </div>
                      </ContactCoordinateView>
                    </CardShell>
                  )}
                </div>
              </MotionFadeUp>
            </div>

            {/* Right Column: Dedicated Contact Form Container (Separate from configurable cards) */}
            <div className="lg:col-span-6">
              <MotionFadeUp delay={0.08}>
                <div
                  style={{
                    borderRadius: 'calc(var(--radius) * 1.5)',
                    backgroundColor: 'var(--card-bg, #ffffff)',
                    color: 'var(--text, #294124)',
                  }}
                  className="p-6 sm:p-10 border border-(--border) shadow-xl shadow-stone-900/5 space-y-6"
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
                    buttonLabel="Send Inquiry to Studio"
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
        tagline={business.tagline}
        category={business.category}
        contact={contact}
        businessSlug={business.slug}
        uiHash={uiHash}
        headingClass={font.headingClass}
      />
    </div>
  );
}
