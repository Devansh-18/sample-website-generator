import React from 'react';
import { Star } from 'lucide-react';
import { TestimonialCardProps } from '../types';

export function TestimonialCardView({
  authorName,
  roleOrCompany,
  rating,
  quote,
  headingClass = '',
}: TestimonialCardProps) {
  return (
    <div className="flex-1 flex flex-col justify-between h-full space-y-6">
      <div className="space-y-4 flex-1">
        {/* Rating Stars & Source Tag */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1 text-(--accent)">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${i < rating ? 'fill-current text-(--accent)' : 'text-(--border)'}`}
              />
            ))}
          </div>
          <span className="text-[11px] font-semibold text-(--muted) uppercase tracking-wider">
            Verified Review
          </span>
        </div>

        <p className="text-base text-(--text) leading-relaxed font-normal">
          &ldquo;{quote}&rdquo;
        </p>
      </div>

      {/* Author Avatar Monogram + Meta */}
      <div className="flex items-center space-x-3.5 pt-5 border-t border-(--border)/60 mt-auto">
        <div
          style={{ borderRadius: 'calc(var(--radius) * 0.75)' }}
          className="w-11 h-11 bg-(--secondary) text-(--secondary-foreground) font-bold flex items-center justify-center text-sm shadow-xs shrink-0"
        >
          {authorName.charAt(0).toUpperCase()}
        </div>
        <div>
          <h5 className={`text-sm font-bold text-(--text) ${headingClass}`}>{authorName}</h5>
          <p className="text-xs text-(--muted)">{roleOrCompany}</p>
        </div>
      </div>
    </div>
  );
}

