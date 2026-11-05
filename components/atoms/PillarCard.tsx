'use client';

import React from 'react';
import { ShieldCheck, Sparkles, Award } from 'lucide-react';
import { MotionHoverCard } from '@/components/motion/MotionHoverCard';

interface PillarCardProps {
  title: string;
  description: string;
  iconName?: string;
  headingClass?: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  ShieldCheck,
  Sparkles,
  Award,
};

export function PillarCard({ title, description, iconName, headingClass = '' }: PillarCardProps) {
  const IconComponent = (iconName && iconMap[iconName]) || ShieldCheck;

  return (
    <MotionHoverCard className="h-full w-full">
      <div
        style={{ borderRadius: 'var(--radius)' }}
        className="h-full w-full p-7 sm:p-8 bg-(--card-bg) border border-(--border) flex flex-col justify-between space-y-5 shadow-xs transition-all duration-300 hover:border-(--primary)/30 hover:shadow-md"
      >
        <div className="space-y-4 flex-1 flex flex-col">
          <div
            style={{ borderRadius: 'calc(var(--radius) * 0.75)' }}
            className="w-12 h-12 bg-(--secondary)/60 text-(--primary) flex items-center justify-center border border-(--border)/60 shrink-0"
          >
            <IconComponent className="w-6 h-6 text-(--primary)" />
          </div>

          <h3 className={`text-xl font-bold text-(--text) ${headingClass}`}>
            {title}
          </h3>

          <p className="text-sm text-(--muted) leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </MotionHoverCard>
  );
}
