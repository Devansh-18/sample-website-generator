'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Building2, PlusCircle, Users, LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import { AuthSessionPayload } from '@/lib/contracts/auth.contract';
import { siteConfig } from '@/lib/config/site';

interface AdminNavbarProps {
  user: AuthSessionPayload;
}

export function AdminNavbar({ user }: AdminNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const navLinks = [
    { label: 'Businesses', href: '/admin/businesses', icon: Building2 },
    { label: 'Add Business', href: '/admin/businesses/new', icon: PlusCircle },
    ...(user.role === 'super_admin'
      ? [{ label: 'Admin Users', href: '/admin/users', icon: Users }]
      : []),
  ];

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <Link href="/admin" className="flex items-center space-x-2 font-bold text-slate-900 text-lg">
            <span className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-black text-sm">
              {siteConfig.logo.monogram}
            </span>
            <span>{siteConfig.name}</span>
          </Link>

          <nav className="hidden md:flex space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200 text-xs text-slate-700">
            {user.role === 'super_admin' ? (
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            ) : (
              <UserIcon className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span className="font-semibold text-slate-900">{user.name}</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                user.role === 'super_admin'
                  ? 'bg-indigo-100 text-indigo-800'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {user.role === 'super_admin' ? 'Super Admin' : 'Admin'}
            </span>
          </div>

          <button
            onClick={handleLogout}
            title="Log out"
            className="p-2 text-slate-500 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

