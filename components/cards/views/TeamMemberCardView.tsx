import React from 'react';
import { TeamMemberCardProps } from '../types';

export function TeamMemberCardView({
  name,
  role,
  bio,
  headingClass = '',
}: TeamMemberCardProps) {
  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between h-full">
      <div className="space-y-4">
        <div
          style={{ borderRadius: 'calc(var(--radius) * 0.75)' }}
          className="w-16 h-16 bg-(--secondary) text-(--primary) text-2xl font-bold flex items-center justify-center border border-(--border) shadow-xs shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:bg-(--accent) group-hover:text-white"
        >
          {name.charAt(0).toUpperCase()}
        </div>

        <div>
          <h4
            className={`text-xl font-bold text-(--text) group-hover:text-(--accent) transition-colors ${headingClass}`}
          >
            {name}
          </h4>
          <p className="text-xs font-semibold text-(--accent) uppercase tracking-wider mt-1">
            {role}
          </p>
        </div>

        <p className="text-sm text-(--muted) leading-relaxed font-normal">
          {bio}
        </p>
      </div>
    </div>
  );
}
