import React from 'react';
import { ContactCoordinateProps } from '../types';

export function ContactCoordinateView({
  icon: Icon,
  label,
  children,
}: ContactCoordinateProps) {
  return (
    <div className="flex items-start space-x-3.5 w-full">
      <div
        style={{ borderRadius: 'calc(var(--radius) * 0.75)' }}
        className="w-10 h-10 bg-(--secondary) text-(--primary) flex items-center justify-center shrink-0 mt-0.5"
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-(--muted)">
          {label}
        </p>
        <div className="mt-0.5">{children}</div>
      </div>
    </div>
  );
}

