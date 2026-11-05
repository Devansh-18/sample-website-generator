'use client';

import React from 'react';
import Link from 'next/link';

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
 * Signature pill geometry, uppercase bold tracking, saffron hover transition, active scale.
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
  const variantStyles = {
    primary:
      'bg-(--primary) text-(--primary-foreground) hover:bg-(--accent) hover:text-(--text) px-8 py-3.5 sm:py-4 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-sm hover:shadow-md',
    secondary:
      'bg-(--secondary) text-(--secondary-foreground) hover:bg-(--accent) hover:text-(--text) border border-(--border) px-8 py-3.5 sm:py-4 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-sm hover:shadow-md',
    navbar:
      'bg-(--primary) text-(--primary-foreground) hover:bg-(--accent) hover:text-(--text) px-6 py-2.5 text-xs font-bold uppercase tracking-wider shadow-xs hover:shadow-md',
    outline:
      'border border-(--border) text-(--text) hover:border-(--accent) hover:text-(--accent) px-6 py-2.5 text-xs font-bold uppercase tracking-wider',
  }[variant];

  const baseClasses = `inline-flex items-center justify-center space-x-2.5 rounded-full transition-all duration-300 active:scale-95 cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${variantStyles} ${className}`;

  if (href) {
    return (
      <Link href={href} className={baseClasses} aria-disabled={disabled}>
        <span>{children}</span>
        {icon && <span className="shrink-0">{icon}</span>}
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
      <span>{children}</span>
      {icon && <span className="shrink-0">{icon}</span>}
    </button>
  );
}

