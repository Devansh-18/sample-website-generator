'use client';

import React from 'react';
import { MotionHoverCard } from '@/components/motion/MotionHoverCard';
import {
  Building2,
  Sparkles,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Building2,
  Sparkles,
  Layers,
  ShieldCheck,
  CheckCircle2,
};

export interface FeatureCardData {
  title: string;
  description: string;
  tag?: string;
  iconName?: string;
  price?: string;
  imageUrl?: string;
}

export interface FeatureCardProps {
  item: FeatureCardData;
  headingClass?: string;
}

export type FeatureCardComponent = React.ComponentType<FeatureCardProps>;

/**
 * Artisanal Media & Feature Card (Preset 0)
 * Strict equal-height flexbox architecture with zero hardcoded placeholder strings.
 * If optional fields (price, tag, imageUrl) are missing, elements are omitted cleanly.
 */
export function CardArtisanalMedia({ item, headingClass = '' }: FeatureCardProps) {
  const IconComponent = (item.iconName && ICON_MAP[item.iconName]) || Sparkles;

  return (
    <MotionHoverCard className="h-full w-full flex flex-col">
      <div
        style={{ borderRadius: 'var(--radius)' }}
        className="h-full w-full p-7 sm:p-8 bg-(--card-bg) border border-(--border) flex flex-col justify-between group transition-all duration-300 hover:border-(--accent) hover:shadow-xl hover:shadow-stone-900/5 relative overflow-hidden"
      >
        {/* Subtle decorative warm corner glow */}
        <div className="absolute top-0 right-0 w-28 h-28 bg-(--accent)/10 rounded-bl-full pointer-events-none transition-transform duration-300 group-hover:scale-125" />

        {/* Content Body (Flex-1 ensures cards stretch equally) */}
        <div className="flex-1 flex flex-col space-y-5">
          {/* Top Row: Icon Container + Optional Tag Pill */}
          <div className="flex items-center justify-between">
            <div
              style={{ borderRadius: 'calc(var(--radius) * 0.75)' }}
              className="h-12 w-12 bg-(--secondary) text-(--primary) flex items-center justify-center transition-colors duration-300 group-hover:bg-(--primary) group-hover:text-(--primary-foreground) shadow-2xs shrink-0"
            >
              <IconComponent className="w-6 h-6" />
            </div>

            {item.tag && (
              <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-(--accent)/15 text-(--accent) border border-(--accent)/30">
                {item.tag}
              </span>
            )}
          </div>

          {/* Optional Card Image */}
          {item.imageUrl && (
            <div
              style={{ borderRadius: 'calc(var(--radius) * 0.5)' }}
              className="w-full h-44 overflow-hidden border border-(--border)/60 bg-(--secondary)/30"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
          )}

          {/* Title & Description */}
          <div className="space-y-2.5 flex-1">
            <h3
              className={`text-xl font-bold text-(--text) group-hover:text-(--accent) transition-colors leading-snug ${headingClass}`}
            >
              {item.title}
            </h3>
            <p className="text-sm text-(--muted) leading-relaxed font-normal">
              {item.description}
            </p>
          </div>
        </div>

        {/* Bottom Alignment Row (Zero dummy strings; omitted if no price and no link action) */}
        <div className="pt-5 mt-5 border-t border-(--border)/60 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
          {item.price ? (
            <span className="text-base font-bold text-(--primary)">{item.price}</span>
          ) : (
            <span />
          )}

          <div className="h-8 w-8 rounded-full bg-(--secondary) text-(--text) flex items-center justify-center transition-all duration-300 group-hover:bg-(--accent) group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-2xs shrink-0 ml-auto">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </MotionHoverCard>
  );
}

