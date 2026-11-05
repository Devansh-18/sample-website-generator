import React from 'react';
import Link from 'next/link';
import { getSessionFromCookie } from '@/lib/auth/session';
import { BusinessService } from '@/lib/services/business.service';
import { Building2, PlusCircle, Link as LinkIcon, ExternalLink, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { encodeUiHash, DEFAULT_UI_INDICES } from '@/lib/ui-hash';
import { DashboardLinkGenerator } from '@/components/admin/DashboardLinkGenerator';

export default async function AdminDashboardPage() {
  const session = await getSessionFromCookie();
  if (!session) return null;

  const businesses = await BusinessService.listBusinesses({
    userId: session.userId,
    role: session.role,
  });

  const defaultHash = encodeUiHash(DEFAULT_UI_INDICES);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome back, {session.name}
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {session.role === 'super_admin' ? 'Super Admin (Global Scope)' : 'Tenant Scope'}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {session.role === 'super_admin'
              ? 'You have global visibility across all admin tenants and businesses.'
              : 'Managing your isolated tenant businesses and on-demand sample previews.'}
          </p>
        </div>

        <Link href="/admin/businesses/new">
          <Button className="flex items-center space-x-2">
            <PlusCircle className="w-4 h-4" />
            <span>New Business</span>
          </Button>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {session.role === 'super_admin' ? 'Total Platform Businesses' : 'Your Businesses'}
            </p>
            <p className="text-2xl font-bold text-slate-900">{businesses.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <LinkIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Preview Route Pattern
            </p>
            <p className="text-sm font-mono font-semibold text-slate-800">
              /[uiHash]/[businessSlug]
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Isolation Boundary
            </p>
            <p className="text-sm font-semibold text-emerald-600">
              100% Tenant Enforced
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Outreach Link Generator */}
      <DashboardLinkGenerator
        businesses={businesses.map((b) => ({ id: b.id, name: b.name, slug: b.slug }))}
      />

      {/* Businesses Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Configured Businesses</h2>
          <Link
            href="/admin/businesses"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            View All ({businesses.length}) &rarr;
          </Link>
        </div>

        {businesses.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-semibold text-slate-800">No businesses added yet</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Add your first business using the admin form to generate sample preview links.
            </p>
            <Link href="/admin/businesses/new" className="inline-block pt-2">
              <Button size="sm">Create First Business</Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Name</th>
                  <th className="px-6 py-3.5">Slug</th>
                  <th className="px-6 py-3.5">Default Preview URL</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {businesses.slice(0, 5).map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{b.name}</td>
                    <td className="px-6 py-4 font-mono text-xs text-indigo-600">{b.slug}</td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      /{defaultHash}/{b.slug}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/${defaultHash}/${b.slug}`}
                        target="_blank"
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        <span>Preview</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

