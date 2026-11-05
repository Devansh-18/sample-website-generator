'use client';

import React from 'react';
import { MotionHoverCard } from '@/components/motion/MotionHoverCard';

interface TeamMemberCardProps {
  name: string;
  role: string;
  bio: string;
  headingClass?: string;
}

export function TeamMemberCard({ name, role, bio, headingClass = '' }: TeamMemberCardProps) {
  return (
    <MotionHoverCard className="h-full w-full">
      <div
        style={{ borderRadius: 'var(--radius)' }}
        className="h-full w-full p-7 sm:p-8 bg-(--card-bg) border border-(--border) flex flex-col justify-between space-y-6 shadow-xs transition-all duration-300 hover:border-(--primary)/30 hover:shadow-md"
      >
        <div className="space-y-4 flex-1 flex flex-col">
          <div
            style={{ borderRadius: 'calc(var(--radius) * 0.75)' }}
            className="w-16 h-16 bg-(--secondary) text-(--secondary-foreground) text-2xl font-bold flex items-center justify-center border border-(--border)/60 shadow-xs shrink-0"
          >
            {name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h4 className={`text-xl font-bold text-(--text) ${headingClass}`}>{name}</h4>
            <p className="text-xs font-semibold text-(--primary) uppercase tracking-wider mt-1">
              {role}
            </p>
          </div>

          <p className="text-sm text-(--muted) leading-relaxed">
            {bio}
          </p>
        </div>
      </div>
    </MotionHoverCard>
  );
}
