'use client';

import React, { useState, useEffect } from 'react';

interface NavbarContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function NavbarContainer({ children, className = '' }: NavbarContainerProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        className ? className : isScrolled
          ? 'bg-(--background)/85 backdrop-blur-md border-b border-(--border)/80 shadow-xs py-3.5'
          : 'bg-transparent border-b border-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {children}
      </div>
    </header>
  );
}
