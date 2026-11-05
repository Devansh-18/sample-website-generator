'use client';

import React from 'react';

interface ProcessStepCardProps {
  stepNumber: number;
  title: string;
  description: string;
  headingClass?: string;
}

export function ProcessStepCard({
  stepNumber,
  title,
  description,
  headingClass = '',
}: ProcessStepCardProps) {
  const formattedNumber = stepNumber < 10 ? `0${stepNumber}` : `${stepNumber}`;

  return (
    <div
      style={{ borderRadius: 'var(--radius)' }}
      className="h-full w-full p-7 sm:p-8 bg-(--card-bg) border border-(--border) flex flex-col justify-between shadow-xs relative overflow-hidden group transition-all duration-300 hover:border-(--primary)/40 hover:shadow-md"
    >
      <div className="space-y-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-(--accent)/15 text-(--accent) border border-(--accent)/30 tracking-wider uppercase">
            Phase {formattedNumber}
          </span>
          <span className="text-2xl font-bold text-(--border) group-hover:text-(--primary)/20 transition-colors">
            #{stepNumber}
          </span>
        </div>

        <div className="space-y-2.5 flex-1 flex flex-col">
          <h4 className={`text-lg font-bold text-(--text) group-hover:text-(--primary) transition-colors leading-snug ${headingClass}`}>
            {title}
          </h4>
          <p className="text-sm text-(--muted) leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
