'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  extractBusinessBasePath,
  isExternalHref,
  resolveBusinessHref,
} from '@/lib/utils';

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'navbar' | 'outline';
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export type ButtonComponent = React.ComponentType<ButtonProps>;

/**
 * Heritage Pill Button (Preset 0)
 * Signature pill geometry, uppercase bold tracking, elastic spring physics,
 * tactile scale bounce, and theme-variable hover illumination.
 */
export function HeritagePillButton({
  variant = 'primary',
  children,
  href,
  onClick,
  type = 'button',
  className = '',
  disabled = false,
  icon,
}: ButtonProps) {
  const params = useParams<{ uiHash?: string | string[]; businessSlug?: string | string[] }>();
  const businessBasePath = extractBusinessBasePath(params);
  const resolvedHref = href ? resolveBusinessHref(href, businessBasePath) : undefined;

  const variantStyles = {
    primary:
      'bg-(--primary) text-(--primary-foreground) hover:bg-(--accent) hover:text-(--text) border border-transparent px-8 py-3.5 sm:py-4 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-sm hover:shadow-xl hover:shadow-(--accent)/25 hover:scale-[1.03]',
    secondary:
      'bg-(--secondary) text-(--secondary-foreground) hover:bg-(--accent) hover:text-(--text) border border-(--border)/60 px-8 py-3.5 sm:py-4 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-sm hover:shadow-xl hover:shadow-(--accent)/20 hover:scale-[1.03]',
    navbar:
      'bg-(--primary) text-(--primary-foreground) hover:bg-(--accent) hover:text-(--text) border border-transparent px-6 py-2.5 text-xs font-bold uppercase tracking-wider shadow-xs hover:shadow-lg hover:shadow-(--accent)/20 hover:scale-[1.03]',
    outline:
      'border border-(--border) text-(--text) hover:border-(--accent) hover:text-(--accent) hover:bg-(--secondary)/40 px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:scale-[1.03]',
  }[variant];

  const baseClasses = `group inline-flex items-center justify-center space-x-2.5 rounded-full transition-all duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-95 cursor-pointer disabled:opacity-50 disabled:pointer-events-none select-none ${variantStyles} ${className}`;

  const content = (
    <>
      <span>{children}</span>
      {icon && <span className="shrink-0 transition-transform duration-300 group-hover:translate-x-1">{icon}</span>}
    </>
  );

  if (resolvedHref) {
    if (isExternalHref(resolvedHref)) {
      return (
        <a href={resolvedHref} className={baseClasses} aria-disabled={disabled}>
          {content}
        </a>
      );
    }

    return (
      <Link href={resolvedHref} className={baseClasses} aria-disabled={disabled}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={baseClasses}
    >
      {content}
    </button>
  );
}
