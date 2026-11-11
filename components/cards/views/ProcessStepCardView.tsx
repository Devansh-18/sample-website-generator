import React from 'react';
import { ProcessStepCardProps } from '../types';

export function ProcessStepCardView({
  stepNumber,
  title,
  description,
  headingClass = '',
}: ProcessStepCardProps) {
  const formattedNumber = stepNumber < 10 ? `0${stepNumber}` : `${stepNumber}`;

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-(--accent)/15 text-(--accent) border border-(--accent)/30 tracking-wider uppercase">
          Phase {formattedNumber}
        </span>
        <span className="text-2xl font-bold text-(--border) group-hover:text-(--primary)/20 transition-colors">
          #{stepNumber}
        </span>
      </div>

      <div className="space-y-2 flex-1 flex flex-col justify-end">
        <h4 className={`text-base sm:text-lg font-bold text-(--text) group-hover:text-(--primary) transition-colors leading-snug ${headingClass}`}>
          {title}
        </h4>
        <p className="text-sm text-(--muted) leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

