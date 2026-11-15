import React from 'react';
import {
  Building2,
  Sparkles,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Award,
  ArrowUpRight,
  LucideIcon,
} from 'lucide-react';
import { FeatureCardProps } from '../types';

const ICON_MAP: Record<string, LucideIcon> = {
  Building2,
  Sparkles,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Award,
};

export function FeatureCardView({ item, headingClass = '' }: FeatureCardProps) {
  const IconComponent = (item.iconName && ICON_MAP[item.iconName]) || Sparkles;

  return (
    <div className="flex-1 flex flex-col justify-between h-full">
      {/* Content Body */}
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
        {item.imageUrl?.trim() && (
          <div
            style={{ borderRadius: 'calc(var(--radius) * 0.5)' }}
            className="w-full h-44 overflow-hidden border border-(--border)/60 bg-(--secondary)/30"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imageUrl.trim()}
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

      {/* Bottom Alignment Row */}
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
  );
}

