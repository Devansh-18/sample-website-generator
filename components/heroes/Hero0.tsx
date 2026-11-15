'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MotionFadeUp } from '@/components/motion/MotionFadeUp';
import { Sparkles, ArrowRight } from 'lucide-react';
import { ButtonComponent, HeritagePillButton } from '@/components/buttons/Button0';
import { getFallbackImage } from '@/lib/media/fallback';

export interface HeroProps {
  badgeText?: string;
  headline: string;
  subheadline: string;
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
  };
  mediaUrl?: string;
  businessType?: string;
  headingClass?: string;
  layoutMode?: 'split' | 'centered';
  ButtonComponent?: ButtonComponent;
}

export type HeroComponent = React.ComponentType<HeroProps>;

/**
 * Split Showcase Hero (Preset 0)
 * Clean editorial split layout consuming unified ButtonComponent,
 * dynamic businessType fallback imagery, and zero hardcoded dummy copy.
 */
export function HeroSplitShowcase({
  badgeText,
  headline,
  subheadline,
  primaryCta,
  secondaryCta,
  mediaUrl,
  businessType,
  headingClass = '',
  ButtonComponent = HeritagePillButton,
}: HeroProps) {
  const shouldReduceMotion = useReducedMotion();
  const resolvedImage = mediaUrl?.trim() || getFallbackImage(businessType, 'hero');

  return (
    <section className="relative pt-20 pb-12 sm:pt-24 sm:pb-16 md:pt-28 md:pb-20 lg:pt-30 lg:pb-24 overflow-hidden">
      {/* Background ambient radial highlights */}
      <div
        className="absolute top-0 right-1/4 -z-10 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: 'var(--primary)' }}
      />
      <div
        className="absolute top-24 left-8 -z-10 w-80 h-80 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ background: 'var(--accent)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Narrative & Action Hierarchy */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            {badgeText && (
              <MotionFadeUp delay={0.05}>
                {/* Floating animation rotating smoothly from -3deg to 3deg */}
                <motion.div
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : {
                          rotate: [-3, 3, -3],
                          y: [-4, 4, -4],
                        }
                  }
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-(--accent)/15 text-(--accent) border border-(--accent)/30 text-xs font-bold uppercase tracking-wider shadow-2xs select-none"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{badgeText}</span>
                </motion.div>
              </MotionFadeUp>
            )}

            <MotionFadeUp delay={0.15}>
              <h1
                className={`text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-(--text) leading-[1.12] ${headingClass}`}
              >
                {headline}
              </h1>
            </MotionFadeUp>

            <MotionFadeUp delay={0.25}>
              <p className="text-base sm:text-lg lg:text-xl text-(--muted) max-w-2xl font-normal leading-relaxed">
                {subheadline}
              </p>
            </MotionFadeUp>

            {/* Strict Button Hierarchy using ButtonComponent */}
            <MotionFadeUp delay={0.35} className="w-full">
              <div
                className={
                  secondaryCta
                    ? 'grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 w-full sm:w-fit'
                    : 'flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2 w-full sm:w-auto'
                }
              >
                <ButtonComponent
                  variant="primary"
                  href={primaryCta.href}
                  className="w-full h-full text-center justify-center sm:min-w-44 sm:whitespace-nowrap"
                  icon={<ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
                >
                  {primaryCta.label}
                </ButtonComponent>

                {secondaryCta && (
                  <ButtonComponent
                    variant="secondary"
                    href={secondaryCta.href}
                    className="w-full h-full text-center justify-center sm:min-w-44 sm:whitespace-nowrap"
                  >
                    {secondaryCta.label}
                  </ButtonComponent>
                )}
              </div>
            </MotionFadeUp>
          </div>

          {/* Right Column: Hero Visual Container */}
          <div className="lg:col-span-5 relative w-full">
            <MotionFadeUp delay={0.25}>
              <div
                style={{ borderRadius: 'var(--radius)' }}
                className="relative overflow-hidden border border-(--border) bg-(--card-bg) shadow-xl aspect-4/3 sm:aspect-16/11 group w-full"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolvedImage}
                  alt={headline}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="eager"
                />
              </div>
            </MotionFadeUp>
          </div>
        </div>
      </div>
    </section>
  );
}

