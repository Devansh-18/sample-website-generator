import React from 'react';
import {
  Building2,
  Sparkles,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Award,
  LucideIcon,
} from 'lucide-react';
import { PillarCardProps } from '../types';

const ICON_MAP: Record<string, LucideIcon> = {
  Building2,
  Sparkles,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Award,
};

export function PillarCardView({
  title,
  description,
  iconName,
  headingClass = '',
}: PillarCardProps) {
  const IconComponent = (iconName && ICON_MAP[iconName]) || ShieldCheck;

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between h-full">
      <div className="space-y-4">
        <div
          style={{ borderRadius: 'calc(var(--radius) * 0.75)' }}
          className="w-12 h-12 bg-(--secondary) text-(--primary) flex items-center justify-center border border-(--border) shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:bg-(--accent) group-hover:text-white"
        >
          <IconComponent className="w-6 h-6" />
        </div>

        <h3
          className={`text-xl font-bold text-(--text) group-hover:text-(--accent) transition-colors ${headingClass}`}
        >
          {title}
        </h3>

        <p className="text-sm text-(--muted) leading-relaxed font-normal">
          {description}
        </p>
      </div>
    </div>
  );
}
