'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { PlusCircle, ChevronDown, FileCode2, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface CreateBusinessDropdownProps {
  size?: 'sm' | 'md';
  className?: string;
}

export function CreateBusinessDropdown({ size = 'md', className = '' }: CreateBusinessDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={`relative inline-block text-left ${className}`} ref={containerRef}>
      <Button
        size={size}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center space-x-2 shadow-xs cursor-pointer"
      >
        <PlusCircle className="w-4 h-4" />
        <span>Create Business</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </Button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-64 origin-top-right rounded-xl bg-white p-1.5 shadow-xl ring-1 ring-slate-900/10 border border-slate-100 focus:outline-none animate-in fade-in-0 zoom-in-95 duration-100">
          <Link
            href="/admin/businesses/new?mode=json"
            onClick={() => setIsOpen(false)}
            className="flex items-start space-x-3 rounded-lg p-2.5 text-left text-sm hover:bg-indigo-50/80 transition-colors group"
          >
            <div className="p-1.5 rounded-md bg-indigo-100 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white transition-colors shrink-0">
              <FileCode2 className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 group-hover:text-indigo-900">JSON Paste</p>
              <p className="text-xs text-slate-500 mt-0.5">Paste raw JSON to provision all sections at once</p>
            </div>
          </Link>

          <Link
            href="/admin/businesses/new?mode=manual"
            onClick={() => setIsOpen(false)}
            className="flex items-start space-x-3 rounded-lg p-2.5 text-left text-sm hover:bg-slate-100/80 transition-colors group"
          >
            <div className="p-1.5 rounded-md bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition-colors shrink-0">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Manual Fill</p>
              <p className="text-xs text-slate-500 mt-0.5">Step-by-step form for identity, home, about, catalog</p>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
