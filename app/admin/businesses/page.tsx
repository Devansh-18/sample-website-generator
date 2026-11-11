import React from 'react';
import Link from 'next/link';
import { getSessionFromCookie } from '@/lib/auth/session';
import { BusinessService } from '@/lib/services/business.service';
import { Building2, PlusCircle, ExternalLink, Calendar, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { encodeUiHash, DEFAULT_UI_INDICES } from '@/lib/ui-hash';

export default async function BusinessesListPage() {
  const session = await getSessionFromCookie();
  if (!session) return null;

  const businesses = await BusinessService.listBusinesses({
    userId: session.userId,
    role: session.role,
  });

  const defaultHash = encodeUiHash(DEFAULT_UI_INDICES);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Businesses Directory</h1>
          <p className="text-sm text-slate-500 mt-1">
            {session.role === 'super_admin'
              ? 'All tenant businesses across the platform.'
              : 'Businesses created under your account.'}
          </p>
        </div>

        <Link href="/admin/businesses/new">
          <Button className="flex items-center space-x-2">
            <PlusCircle className="w-4 h-4" />
            <span>Add Business</span>
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {businesses.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-semibold text-slate-800">No businesses found</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Get started by creating your first business.
            </p>
            <Link href="/admin/businesses/new" className="inline-block pt-2">
              <Button size="sm">Create Business</Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4">Business Name</th>
                  <th className="px-6 py-4">Vertical</th>
                  <th className="px-6 py-4">Slug</th>
                  <th className="px-6 py-4">Created Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {businesses.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{b.name}</td>
                    <td className="px-6 py-4">
                      {b.businessType ? (
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {b.businessType}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-indigo-600">{b.slug}</td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      <div className="flex items-center space-x-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{new Date(b.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-grid grid-cols-2 gap-2">
                        <Link
                          href={`/admin/businesses/${b.id}/edit`}
                          className="w-full inline-flex items-center justify-center space-x-1 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </Link>

                        <Link
                          href={`/${defaultHash}/${b.slug}`}
                          target="_blank"
                          className="w-full inline-flex items-center justify-center space-x-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <span>Preview</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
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
