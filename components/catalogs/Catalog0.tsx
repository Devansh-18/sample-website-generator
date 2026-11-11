'use client';

import React from 'react';
import { CatalogProps } from './types';
import { MotionFadeUp } from '@/components/motion/MotionFadeUp';

/**
 * Catalog0: Classic Dot-Leader Menu / Artisanal Catalog (Preset 0)
 *
 * Design Specifications:
 * - Desktop 2-column layout with an elegant vertical dividing line with proper spacing on both sides.
 * - Bold primary-colored category headers.
 * - Restaurant-style dot-leader lines ("item name . . . price").
 * - Responsive constraint widths: item name wraps cleanly without impacting the right-aligned price.
 * - Cohesive continuous canvas (no horizontal dividing sections).
 */
export function Catalog0({
  catalog,
  headingClass = '',
  businessName,
}: CatalogProps) {
  const categories = catalog?.categories || [];
  const items = catalog?.items || [];

  if (categories.length === 0) {
    return (
      <div className="text-center py-20 px-4">
        <p className="text-lg font-semibold text-(--muted)">
          Our catalog is currently being curated.
        </p>
        <p className="text-sm text-(--muted)/80 mt-1">
          Please check back shortly or contact our team for bespoke requests.
        </p>
      </div>
    );
  }

  // Split categories into left and right columns for balanced desktop view
  const leftColumnCategories = categories.filter((_, idx) => idx % 2 === 0);
  const rightColumnCategories = categories.filter((_, idx) => idx % 2 === 1);

  const renderCategory = (cat: (typeof categories)[number]) => {
    const categoryItems = items.filter((item) => item.categoryIds.includes(cat.id));

    return (
      <div key={cat.id} className="space-y-6">
        {/* Category Header: Bold & Primary Color */}
        <div className="pb-3 border-b-2 border-(--primary)/20">
          <h3
            className={`text-2xl sm:text-3xl font-extrabold text-(--primary) tracking-tight ${headingClass}`}
          >
            {cat.name}
          </h3>
        </div>

        {/* Category Items List with Dot-Leader Rows */}
        <div className="space-y-4">
          {categoryItems.length === 0 ? (
            <p className="text-sm italic text-(--muted)">No items listed currently.</p>
          ) : (
            categoryItems.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[minmax(0,1fr)_48px_80px] sm:grid-cols-[minmax(0,1fr)_64px_96px] lg:grid-cols-[minmax(0,1fr)_72px_104px] gap-2 sm:gap-3 lg:gap-4 items-start py-1.5 group"
              >
                {/* Item Name: takes fixed available column width, wraps gracefully without shifting dots or price */}
                <div className="min-w-0 pr-1">
                  <span className="font-semibold text-base sm:text-lg text-(--text) leading-snug break-words group-hover:text-(--accent) transition-colors block">
                    {item.name}
                  </span>
                </div>

                {/* Dot Leader Line (...): fixed width, rendered on level of the first line */}
                <div
                  aria-hidden="true"
                  className="w-full flex items-center h-[22px] sm:h-[25px]"
                >
                  <div className="w-full border-b-2 border-dotted border-(--muted)/40" />
                </div>

                {/* Price: dedicated fixed width, starts from same line across the entire column, aligned with first line */}
                <div className="w-full text-left pl-1">
                  <span className="font-bold text-base sm:text-lg text-(--text) tracking-wide whitespace-nowrap block leading-snug">
                    {item.price}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      {/* Desktop 2-column layout with vertical middle dividing rule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-0">
        {/* Left Column */}
        <div className="space-y-12 lg:pr-12 lg:border-r lg:border-(--border)/50">
          {leftColumnCategories.map((cat, idx) => (
            <MotionFadeUp key={cat.id} delay={idx * 0.08}>
              {renderCategory(cat)}
            </MotionFadeUp>
          ))}
        </div>

        {/* Right Column */}
        <div className="space-y-12 lg:pl-12">
          {rightColumnCategories.map((cat, idx) => (
            <MotionFadeUp key={cat.id} delay={idx * 0.08 + 0.05}>
              {renderCategory(cat)}
            </MotionFadeUp>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Catalog0;

