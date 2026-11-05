'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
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
import { getAllRegistryOptions } from '@/lib/registries';

interface LivePreviewToolbarProps {
  currentHash: string;
  businessSlug: string;
}

export function LivePreviewToolbar({ currentHash, businessSlug }: LivePreviewToolbarProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [isClientView, setIsClientView] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const indices = decodeUiHash(currentHash);
  const options = getAllRegistryOptions();

  const handleUpdate = (updatedField: Partial<UiConfigIndices>) => {
    const nextIndices = { ...indices, ...updatedField };
    const nextHash = encodeUiHash(nextIndices);
    router.push(`/${nextHash}/${businessSlug}`);
  };

  const copyOutreachLink = () => {
    const fullUrl = `${window.location.origin}/${currentHash}/${businessSlug}`;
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
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 text-xs">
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

            {/* 5. Navbar Design */}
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

            {/* 6. Hero Layout */}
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

            {/* 7. Card Layout */}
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

            {/* 8. Footer Layout */}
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
          </div>
        )}
      </div>
    </div>
  );
}
