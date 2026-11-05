'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Copy, Check, ExternalLink, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { encodeUiHash, UiConfigIndices, DEFAULT_UI_INDICES } from '@/lib/ui-hash';
import { themeRegistry } from '@/lib/registries/themes';
import { fontRegistry } from '@/lib/registries/fonts';
import { radiusRegistry } from '@/lib/registries/components';

interface DashboardLinkGeneratorProps {
  businesses: { id: string; name: string; slug: string }[];
}

export function DashboardLinkGenerator({ businesses }: DashboardLinkGeneratorProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(businesses[0]?.slug || '');
  const [indices, setIndices] = useState<UiConfigIndices>(DEFAULT_UI_INDICES);
  const [copied, setCopied] = useState(false);

  const hash = encodeUiHash(indices);
  const relativeUrl = selectedSlug ? `/${hash}/${selectedSlug}` : '';

  const handleCopy = () => {
    if (!relativeUrl) return;
    const fullUrl = `${window.location.origin}${relativeUrl}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
      <div className="flex items-center space-x-2">
        <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
          <Sparkles className="w-5 h-5" />
        </span>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Outreach Sample Link Generator
          </h2>
          <p className="text-xs text-slate-500">
            Select design configurations to produce on-demand short URLs for sales outreach.
          </p>
        </div>
      </div>

      {businesses.length === 0 ? (
        <p className="text-sm text-slate-500 italic">
          Please add a business first to generate custom outreach links.
        </p>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Business
              </label>
              <select
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.slug}>
                    {b.name} ({b.slug})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Theme Palette
              </label>
              <select
                value={indices.themeIndex}
                onChange={(e) => setIndices({ ...indices, themeIndex: Number(e.target.value) })}
                className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {Object.entries(themeRegistry).map(([idx, theme]) => (
                  <option key={idx} value={idx}>
                    {theme.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Typography
              </label>
              <select
                value={indices.fontIndex}
                onChange={(e) => setIndices({ ...indices, fontIndex: Number(e.target.value) })}
                className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {Object.entries(fontRegistry).map(([idx, font]) => (
                  <option key={idx} value={idx}>
                    {font.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Corner Radius
              </label>
              <select
                value={indices.radiusIndex}
                onChange={(e) => setIndices({ ...indices, radiusIndex: Number(e.target.value) })}
                className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {Object.entries(radiusRegistry).map(([idx, radius]) => (
                  <option key={idx} value={idx}>
                    {radius.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Generated URL Box */}
          <div className="flex flex-col sm:flex-row items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl gap-3">
            <div className="flex items-center space-x-2 overflow-hidden w-full">
              <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-slate-500">
                Generated URL:
              </span>
              <span className="font-mono text-xs text-indigo-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200 truncate select-all">
                {relativeUrl}
              </span>
              <span className="shrink-0 font-mono text-[11px] text-slate-400 bg-slate-200 px-2 py-0.5 rounded">
                Hash: {hash}
              </span>
            </div>

            <div className="flex items-center space-x-2 shrink-0 w-full sm:w-auto justify-end">
              <Button size="sm" variant="outline" onClick={handleCopy} className="flex items-center space-x-1.5">
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </Button>

              <Link href={relativeUrl} target="_blank">
                <Button size="sm" className="flex items-center space-x-1.5">
                  <span>Open Preview</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

