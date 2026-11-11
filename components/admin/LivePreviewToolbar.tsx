'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Sparkles,
  Copy,
  Check,
  EyeOff,
  Sliders,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { encodeUiHash, decodeUiHash, UiConfigIndices } from '@/lib/ui-hash';
import { getAllRegistryOptions, getAllCraftingItems, craftingIdsToMask, maskToCraftingIds } from '@/lib/registries';

interface LivePreviewToolbarProps {
  currentHash: string;
  businessSlug: string;
}

export function LivePreviewToolbar({ currentHash, businessSlug }: LivePreviewToolbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [copied, setCopied] = useState(false);
  const [isClientView, setIsClientView] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isCraftingOpen, setIsCraftingOpen] = useState(false);

  const indices = decodeUiHash(currentHash);
  const options = getAllRegistryOptions();
  const craftingItems = getAllCraftingItems();
  const enabledCrafting = maskToCraftingIds(indices.craftingMask);

  const handleUpdate = (updatedField: Partial<UiConfigIndices>) => {
    const nextIndices = { ...indices, ...updatedField };
    const nextHash = encodeUiHash(nextIndices);
    const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
    router.push(`/${nextHash}/${businessSlug}${query}`);
  };

  const handleToggleCraftingItem = (componentId: string) => {
    const nextCrafting = enabledCrafting.includes(componentId)
      ? enabledCrafting.filter((id) => id !== componentId)
      : [...enabledCrafting, componentId];
    const nextMask = craftingIdsToMask(nextCrafting);
    handleUpdate({ craftingMask: nextMask });
  };

  const copyOutreachLink = () => {
    const params = new URLSearchParams(searchParams.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    const fullUrl = `${window.location.origin}/${currentHash}/${businessSlug}${query}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isClientView) {
    return (
      <button
        onClick={() => setIsClientView(false)}
        className="fixed bottom-4 right-4 z-50 bg-slate-900/95 text-white text-xs px-3.5 py-2 rounded-full shadow-lg hover:bg-slate-900 flex items-center space-x-1.5 transition-all cursor-pointer backdrop-blur-sm border border-slate-700"
        title="Restore Admin Preview Toolbar"
      >
        <Sliders className="w-3.5 h-3.5 text-emerald-400" />
        <span>Show Admin Toolbar</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-full max-w-5xl px-4 pointer-events-none">
      <div className="bg-slate-950/95 text-white border border-slate-800 rounded-2xl shadow-2xl backdrop-blur-md p-4 pointer-events-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
          <div className="flex items-center space-x-2.5">
            <span className="p-1.5 bg-emerald-600 rounded-lg text-white">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold tracking-wider uppercase text-emerald-400">
                  Admin Live Configuration Toolbar
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 bg-slate-800 text-slate-300 rounded-full border border-slate-700">
                  Hash: {currentHash}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Active business: <span className="font-semibold text-slate-200">{businessSlug}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Quick Crafting Multiselect Dropdown Toggle */}
            <button
              type="button"
              onClick={() => setIsCraftingOpen(!isCraftingOpen)}
              className="flex items-center space-x-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer border bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30"
              title="Open Crafting & Motion Multiselect"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Crafting ({enabledCrafting.length})</span>
            </button>

            <button
              onClick={copyOutreachLink}
              className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied!' : 'Copy Outreach Link'}</span>
            </button>

            <button
              onClick={() => setIsClientView(true)}
              title="Preview pure client view without admin chrome"
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <EyeOff className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              {isCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {!isCollapsed && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 text-xs">
            {/* 1. Theme Palette */}
            <div>
              <label className="block text-slate-400 text-[11px] font-medium mb-1">Theme Palette</label>
              <select
                value={indices.themeIndex}
                onChange={(e) => handleUpdate({ themeIndex: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                {options.themes.map((theme) => (
                  <option key={theme.index} value={theme.index}>
                    {theme.name} (#{theme.index})
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Typography */}
            <div>
              <label className="block text-slate-400 text-[11px] font-medium mb-1">Typography</label>
              <select
                value={indices.fontIndex}
                onChange={(e) => handleUpdate({ fontIndex: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                {options.fonts.map((font) => (
                  <option key={font.index} value={font.index}>
                    {font.name.split('(')[0]} (#{font.index})
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Button Preset */}
            <div>
              <label className="block text-slate-400 text-[11px] font-medium mb-1">Buttons Preset</label>
              <select
                value={indices.buttonIndex}
                onChange={(e) => handleUpdate({ buttonIndex: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                {options.buttons.map((btn) => (
                  <option key={btn.index} value={btn.index}>
                    {btn.name} (#{btn.index})
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Corner Radius */}
            <div>
              <label className="block text-slate-400 text-[11px] font-medium mb-1">Corner Radius</label>
              <select
                value={indices.radiusIndex}
                onChange={(e) => handleUpdate({ radiusIndex: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                {options.radiuses.map((radius) => (
                  <option key={radius.index} value={radius.index}>
                    {radius.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 5. Crafting Components Multiselect Dropdown */}
            <div className="relative">
              <label className="block text-slate-400 text-[11px] font-medium mb-1">
                Crafting Components ({enabledCrafting.length})
              </label>
              <button
                type="button"
                onClick={() => setIsCraftingOpen(!isCraftingOpen)}
                className="w-full flex items-center justify-between bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none cursor-pointer"
              >
                <span className="truncate">
                  {enabledCrafting.length === 0
                    ? 'None (Disabled)'
                    : enabledCrafting.length === craftingItems.length
                    ? 'All Active (Default)'
                    : `${enabledCrafting.length} Selected`}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
              </button>

              {isCraftingOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsCraftingOpen(false)}
                  />
                  <div className="absolute bottom-full mb-2 left-0 sm:left-auto sm:right-0 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3 z-50 space-y-2">
                    <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Crafting & Motion
                      </span>
                      <span className="text-[10px] text-emerald-400 font-semibold">
                        URL Hash Driven
                      </span>
                    </div>
                    <div className="space-y-1.5 max-h-60 overflow-y-auto">
                      {craftingItems.map((item) => {
                        const isChecked = enabledCrafting.includes(item.id);
                        return (
                          <label
                            key={item.id}
                            className="flex items-start space-x-2.5 p-2 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleCraftingItem(item.id)}
                              className="mt-0.5 h-3.5 w-3.5 rounded border-slate-600 bg-slate-800 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-200 truncate">
                                  {item.name}
                                </span>
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/60 ml-1 shrink-0 font-medium">
                                  {item.badge}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-400 leading-tight mt-0.5 line-clamp-2">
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

            {/* 6. Navbar Design */}
            <div>
              <label className="block text-slate-400 text-[11px] font-medium mb-1">Navbar Design</label>
              <select
                value={indices.navbarIndex}
                onChange={(e) => handleUpdate({ navbarIndex: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                {options.navbars.map((nav) => (
                  <option key={nav.index} value={nav.index}>
                    {nav.name} (#{nav.index})
                  </option>
                ))}
              </select>
            </div>

            {/* 7. Hero Layout */}
            <div>
              <label className="block text-slate-400 text-[11px] font-medium mb-1">Hero Layout</label>
              <select
                value={indices.heroIndex}
                onChange={(e) => handleUpdate({ heroIndex: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                {options.heroes.map((hero) => (
                  <option key={hero.index} value={hero.index}>
                    {hero.name} (#{hero.index})
                  </option>
                ))}
              </select>
            </div>

            {/* 8. Card Layout */}
            <div>
              <label className="block text-slate-400 text-[11px] font-medium mb-1">Cards Layout</label>
              <select
                value={indices.servicesIndex}
                onChange={(e) => handleUpdate({ servicesIndex: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                {options.services.map((card) => (
                  <option key={card.index} value={card.index}>
                    {card.name} (#{card.index})
                  </option>
                ))}
              </select>
            </div>

            {/* 9. Footer Layout */}
            <div>
              <label className="block text-slate-400 text-[11px] font-medium mb-1">Footer Layout</label>
              <select
                value={indices.footerIndex}
                onChange={(e) => handleUpdate({ footerIndex: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                {options.footers.map((footer) => (
                  <option key={footer.index} value={footer.index}>
                    {footer.name} (#{footer.index})
                  </option>
                ))}
              </select>
            </div>

            {/* 10. Catalog Preset */}
            <div>
              <label className="block text-slate-400 text-[11px] font-medium mb-1">Catalog Layout</label>
              <select
                value={indices.catalogIndex ?? 0}
                onChange={(e) => handleUpdate({ catalogIndex: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                {options.catalogs.map((cat) => (
                  <option key={cat.index} value={cat.index}>
                    {cat.name} (#{cat.index})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
