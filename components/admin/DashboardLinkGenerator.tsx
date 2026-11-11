'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Copy, Check, ExternalLink, Sparkles, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { encodeUiHash, UiConfigIndices, DEFAULT_UI_INDICES } from '@/lib/ui-hash';
import { themeRegistry } from '@/lib/registries/themes';
import { fontRegistry } from '@/lib/registries/fonts';
import { radiusRegistry } from '@/lib/registries/components';
import { catalogRegistry } from '@/lib/registries/catalogs';
import { getAllCraftingItems, craftingIdsToMask } from '@/lib/registries';

interface DashboardLinkGeneratorProps {
  businesses: { id: string; name: string; slug: string }[];
}

export function DashboardLinkGenerator({ businesses }: DashboardLinkGeneratorProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(businesses[0]?.slug || '');
  const [indices, setIndices] = useState<UiConfigIndices>(DEFAULT_UI_INDICES);
  const [enabledCrafting, setEnabledCrafting] = useState<string[]>(() =>
    getAllCraftingItems().filter((i) => i.defaultEnabled).map((i) => i.id)
  );
  const [isCraftingOpen, setIsCraftingOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const craftingItems = getAllCraftingItems();

  const handleToggleCraftingItem = (id: string) => {
    setEnabledCrafting((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const hash = encodeUiHash({
    ...indices,
    craftingMask: craftingIdsToMask(enabledCrafting),
  });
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Catalog Layout
              </label>
              <select
                value={indices.catalogIndex ?? 0}
                onChange={(e) => setIndices({ ...indices, catalogIndex: Number(e.target.value) })}
                className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {Object.entries(catalogRegistry).map(([idx, cat]) => (
                  <option key={idx} value={idx}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Crafting Components Multiselect Dropdown */}
          <div className="relative">
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Crafting & Motion Components
              </label>
              <span className="text-[11px] font-mono text-emerald-600 font-medium">
                URL Hash Driven ({enabledCrafting.length} Active)
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsCraftingOpen(!isCraftingOpen)}
              className="w-full flex items-center justify-between h-10 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <div className="flex items-center space-x-2 truncate">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">
                  {enabledCrafting.length === 0
                    ? 'None (Disabled)'
                    : enabledCrafting.length === craftingItems.length
                    ? 'All Active (Default)'
                    : `${enabledCrafting.length} Components Active`}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
            </button>

            {isCraftingOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsCraftingOpen(false)}
                />
                <div className="absolute top-full mt-1.5 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Select Crafting Physics
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Multi-Select
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-56 overflow-y-auto">
                    {craftingItems.map((item) => {
                      const isChecked = enabledCrafting.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className="flex items-start space-x-3 p-2.5 rounded-lg border border-slate-100 hover:border-emerald-500/40 hover:bg-slate-50/80 cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleCraftingItem(item.id)}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-slate-800">
                                {item.name}
                              </span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 ml-1 shrink-0">
                                {item.badge}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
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

            <div className="grid grid-cols-2 gap-2 shrink-0 w-full sm:w-fit">
              <Button size="sm" variant="outline" onClick={handleCopy} className="w-full justify-center flex items-center space-x-1.5 whitespace-nowrap">
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </Button>

              <Link href={relativeUrl} target="_blank" className="w-full">
                <Button size="sm" className="w-full justify-center flex items-center space-x-1.5 whitespace-nowrap">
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

