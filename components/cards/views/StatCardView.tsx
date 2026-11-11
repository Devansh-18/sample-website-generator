import React from 'react';
import { StatCardProps } from '../types';

export function StatCardView({
  metric,
  label,
  suffix,
  description,
  headingClass = '',
}: StatCardProps) {
  return (
    <div className="flex flex-col justify-between space-y-3 h-full">
      <div className="flex items-baseline space-x-1">
        <span className={`text-3xl sm:text-4xl font-extrabold tracking-tight text-(--text) ${headingClass}`}>
          {metric}
        </span>
        {suffix && <span className="text-xl font-bold text-(--accent)">{suffix}</span>}
      </div>

      <div className="space-y-1.5 flex-1 flex flex-col justify-end">
        <p className="text-sm font-semibold text-(--muted) tracking-wide">
          {label}
        </p>

        {description && (
          <p className="text-xs text-(--muted)/80 pt-1 border-t border-(--border)/40">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

