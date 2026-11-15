'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import {
  validateBusinessJson,
  SectionErrors,
} from '@/lib/utils/json-business-validator';
import {
  AlertCircle,
  ArrowLeft,
  FileCode2,
  CheckCircle2,
  Loader2,
  Layers,
  Sparkles,
} from 'lucide-react';

const SAMPLE_PLACEHOLDER = `{
  "name": "Apex Architecture Studio",
  "slug": "apex-architecture-studio",
  "businessType": "Architecture & Design",
  "tagline": "Crafting timeless spaces and iconic brand environments",
  "category": "Architecture & Design Studio",
  "contact": {
    "email": "studio@apexstudio.com",
    "phone": "+1 (512) 890-2345",
    "address": {
      "city": "Austin",
      "state": "TX",
      "country": "United States"
    }
  },
  "home": {
    "hero": {
      "headline": "Designing Spaces That Inspire Human Potential",
      "subheadline": "We partner with visionary founders to build sustainable, high-performance environments.",
      "primaryCta": { "label": "Explore Selected Works", "href": "#features" }
    },
    "features": {
      "sectionTitle": "Integrated Design Disciplines",
      "items": [
        {
          "title": "Architectural Masterplanning",
          "description": "Comprehensive site analysis and volumetric spatial planning."
        }
      ]
    }
  },
  "about": {
    "hero": {
      "headline": "About Apex Studio",
      "missionStatement": "Dedicated to delivering exceptional architectural craftsmanship."
    }
  },
  "catalog": {
    "categories": [{ "id": "cat-services", "name": "Design Services" }],
    "items": [
      {
        "id": "item-masterplan",
        "name": "Site Masterplanning",
        "price": "$5,000",
        "categoryIds": ["cat-services"]
      }
    ]
  }
}`;

export function JsonBusinessCreator() {
  const router = useRouter();
  const [jsonText, setJsonText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusStep, setStatusStep] = useState<string>('');
  const [syntaxError, setSyntaxError] = useState<string | null>(null);
  const [sectionErrors, setSectionErrors] = useState<SectionErrors | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const totalErrorsCount =
    (sectionErrors?.business.length || 0) +
    (sectionErrors?.home.length || 0) +
    (sectionErrors?.about.length || 0) +
    (sectionErrors?.catalog.length || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyntaxError(null);
    setSectionErrors(null);
    setApiError(null);

    // 1. Validate JSON & 4 sections
    setStatusStep('Validating JSON contracts...');
    const result = validateBusinessJson(jsonText);

    if (!result.isValid) {
      if (result.syntaxError) {
        setSyntaxError(result.syntaxError);
      } else {
        setSectionErrors(result.errors);
      }
      setStatusStep('');
      return;
    }

    const { business, home, about, catalog } = result.data!;
    setIsSubmitting(true);

    try {
      // Step 1: POST /api/businesses
      setStatusStep('Creating Business identity & contact info...');
      const businessRes = await fetch('/api/businesses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(business),
      });

      const businessData = await businessRes.json();
      if (!businessRes.ok) {
        throw new Error(businessData.error || 'Failed to create business');
      }

      const businessId = businessData.business.id;

      // Step 2: PUT /api/businesses/:id with home
      if (home) {
        setStatusStep('Saving Home page content...');
        const homeRes = await fetch(`/api/businesses/${businessId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ home }),
        });
        const homeData = await homeRes.json();
        if (!homeRes.ok) {
          throw new Error(homeData.error || 'Failed to save home content');
        }
      }

      // Step 3: PUT /api/businesses/:id with about
      if (about) {
        setStatusStep('Saving About page content...');
        const aboutRes = await fetch(`/api/businesses/${businessId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ about }),
        });
        const aboutData = await aboutRes.json();
        if (!aboutRes.ok) {
          throw new Error(aboutData.error || 'Failed to save about content');
        }
      }

      // Step 4: PUT /api/businesses/:id with catalog
      if (catalog) {
        setStatusStep('Saving Catalog content...');
        const catalogRes = await fetch(`/api/businesses/${businessId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ catalog }),
        });
        const catalogData = await catalogRes.json();
        if (!catalogRes.ok) {
          throw new Error(catalogData.error || 'Failed to save catalog');
        }
      }

      setStatusStep('Success! Redirecting to Business Edit...');
      router.push(`/admin/businesses/${businessId}/edit`);
    } catch (err: unknown) {
      setIsSubmitting(false);
      setStatusStep('');
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred while saving';
      setApiError(msg);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
              <FileCode2 className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900">Create Business via JSON Paste</h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Paste your raw business JSON below. All four sections (Business, Home, About, Catalog) will be validated and provisioned.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            href="/admin/businesses/new?mode=manual"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 transition-colors shadow-2xs whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Switch to Manual Form</span>
          </Link>

          <Link
            href="/admin/businesses"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Businesses List</span>
          </Link>
        </div>
      </div>

      {/* API / Runtime Error Banner */}
      {apiError && (
        <div className="flex items-start space-x-2.5 p-4 rounded-lg text-sm border bg-red-50 border-red-200 text-red-800">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Creation Error</p>
            <p className="text-xs text-red-700">{apiError}</p>
          </div>
        </div>
      )}

      {/* Syntax Error Banner */}
      {syntaxError && (
        <div className="flex items-start space-x-2.5 p-4 rounded-lg text-sm border bg-amber-50 border-amber-200 text-amber-900">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Invalid JSON Syntax</p>
            <p className="text-xs font-mono text-amber-800">{syntaxError}</p>
          </div>
        </div>
      )}

      {/* Multi-Section Error Report */}
      {totalErrorsCount > 0 && sectionErrors && (
        <div className="p-4 rounded-xl border border-red-200 bg-red-50/50 space-y-4">
          <div className="flex items-center space-x-2 text-red-800">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <h3 className="font-semibold text-sm">
              Validation Failed: {totalErrorsCount} issue{totalErrorsCount > 1 ? 's' : ''} found across schema contracts
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Business Errors */}
            {sectionErrors.business.length > 0 && (
              <div className="p-3 bg-white rounded-lg border border-red-200 text-xs space-y-1.5 shadow-2xs">
                <span className="font-semibold text-red-700 uppercase tracking-wider text-[11px] block">
                  🏢 Business Identity & Contact ({sectionErrors.business.length})
                </span>
                <ul className="list-disc list-inside space-y-1 text-slate-700 font-mono">
                  {sectionErrors.business.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Home Errors */}
            {sectionErrors.home.length > 0 && (
              <div className="p-3 bg-white rounded-lg border border-red-200 text-xs space-y-1.5 shadow-2xs">
                <span className="font-semibold text-red-700 uppercase tracking-wider text-[11px] block">
                  🏠 Home Page Content ({sectionErrors.home.length})
                </span>
                <ul className="list-disc list-inside space-y-1 text-slate-700 font-mono">
                  {sectionErrors.home.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* About Errors */}
            {sectionErrors.about.length > 0 && (
              <div className="p-3 bg-white rounded-lg border border-red-200 text-xs space-y-1.5 shadow-2xs">
                <span className="font-semibold text-red-700 uppercase tracking-wider text-[11px] block">
                  📖 About Page Content ({sectionErrors.about.length})
                </span>
                <ul className="list-disc list-inside space-y-1 text-slate-700 font-mono">
                  {sectionErrors.about.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Catalog Errors */}
            {sectionErrors.catalog.length > 0 && (
              <div className="p-3 bg-white rounded-lg border border-red-200 text-xs space-y-1.5 shadow-2xs">
                <span className="font-semibold text-red-700 uppercase tracking-wider text-[11px] block">
                  📦 Catalog Content ({sectionErrors.catalog.length})
                </span>
                <ul className="list-disc list-inside space-y-1 text-slate-700 font-mono">
                  {sectionErrors.catalog.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main JSON Textarea Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold flex items-center space-x-1.5">
              <span>Raw JSON Input</span>
              <span className="text-slate-400 font-normal">(accepts raw text or markdown code fence)</span>
            </span>
            {jsonText && (
              <button
                type="button"
                onClick={() => setJsonText('')}
                className="text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <textarea
            value={jsonText}
            onChange={(e) => {
              setJsonText(e.target.value);
              if (syntaxError) setSyntaxError(null);
              if (sectionErrors) setSectionErrors(null);
              if (apiError) setApiError(null);
            }}
            placeholder={SAMPLE_PLACEHOLDER}
            rows={22}
            spellCheck={false}
            className="w-full p-4 font-mono text-xs leading-relaxed text-slate-800 bg-white resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder:text-slate-300"
          />
        </div>

        {/* Action Controls & Status */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
          <div className="text-xs text-slate-500">
            {statusStep ? (
              <div className="flex items-center space-x-2 text-indigo-600 font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{statusStep}</span>
              </div>
            ) : (
              <span>Ready to validate and provision all 4 business layers.</span>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <Button
              type="submit"
              disabled={isSubmitting || !jsonText.trim()}
              isLoading={isSubmitting}
              className="flex items-center space-x-2 px-6"
            >
              <span>Submit & Create Business</span>
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
