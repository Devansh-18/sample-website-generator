'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MediaUploader } from './MediaUploader';
import { BusinessOutput, BusinessContent } from '@/lib/contracts/business.contract';
import { Plus, ArrowLeft, ExternalLink, Save, Check } from 'lucide-react';
import Link from 'next/link';
import { encodeUiHash, DEFAULT_UI_INDICES } from '@/lib/ui-hash';

interface BusinessEditFormProps {
  business: BusinessOutput;
}

export function BusinessEditForm({ business }: BusinessEditFormProps) {
  const router = useRouter();
  const [name, setName] = useState(business.name);
  const [slug, setSlug] = useState(business.slug);
  const [businessType, setBusinessType] = useState(business.businessType || '');
  const [availableTypes, setAvailableTypes] = useState<{ id: string; name: string }[]>([]);
  const [newTypeName, setNewTypeName] = useState('');
  const [isAddingType, setIsAddingType] = useState(false);

  // Content state
  const existingContent = (business.content || {}) as BusinessContent;
  const [tagline, setTagline] = useState(existingContent.identity?.tagline || '');
  const [category, setCategory] = useState(existingContent.identity?.category || '');
  const [email, setEmail] = useState(existingContent.contact?.email || '');
  const [phone, setPhone] = useState(existingContent.contact?.phone || '');
  const [whatsapp, setWhatsapp] = useState(existingContent.contact?.whatsapp || '');
  const [city, setCity] = useState(existingContent.contact?.address?.city || '');
  const [state, setState] = useState(existingContent.contact?.address?.state || '');
  const [street, setStreet] = useState(existingContent.contact?.address?.street || '');

  // Hero section state
  const [heroHeadline, setHeroHeadline] = useState(
    existingContent.home?.hero?.headline || `Welcome to ${business.name}`
  );
  const [heroSubheadline, setHeroSubheadline] = useState(
    existingContent.home?.hero?.subheadline || ''
  );
  const [heroBadgeText, setHeroBadgeText] = useState(
    existingContent.home?.hero?.badgeText || ''
  );
  const [heroPrimaryCtaLabel, setHeroPrimaryCtaLabel] = useState(
    existingContent.home?.hero?.primaryCta?.label || 'Explore Details'
  );
  const [heroPrimaryCtaHref, setHeroPrimaryCtaHref] = useState(
    existingContent.home?.hero?.primaryCta?.href || '#features'
  );
  const [heroSecondaryCtaLabel, setHeroSecondaryCtaLabel] = useState(
    existingContent.home?.hero?.secondaryCta?.label || ''
  );
  const [heroSecondaryCtaHref, setHeroSecondaryCtaHref] = useState(
    existingContent.home?.hero?.secondaryCta?.href || ''
  );
  const [heroMediaUrl, setHeroMediaUrl] = useState(
    existingContent.home?.hero?.mediaUrl || ''
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const res = await fetch('/api/business-types');
        if (res.ok) {
          const data = await res.json();
          setAvailableTypes(data.businessTypes || []);
        }
      } catch {
        // Soft fail
      }
    };
    fetchTypes();
  }, []);

  const handleCreateBusinessType = async () => {
    if (!newTypeName.trim()) return;
    setIsAddingType(true);
    try {
      const res = await fetch('/api/business-types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTypeName.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setAvailableTypes((prev) => [...prev, data.businessType]);
        setBusinessType(data.businessType.name);
        setNewTypeName('');
      } else {
        alert(data.error || 'Failed to add business type');
      }
    } catch {
      alert('Network error');
    } finally {
      setIsAddingType(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSaveSuccess(false);

    try {
      // Assemble content payload
      const updatedContent: BusinessContent = {
        ...existingContent,
        identity: {
          ...existingContent.identity,
          tagline: tagline.trim() || undefined,
          category: category.trim() || 'General Business',
        },
        contact: {
          ...existingContent.contact,
          email: email.trim() || undefined,
          phone: phone.trim() || undefined,
          whatsapp: whatsapp.trim() || undefined,
          address: {
            ...existingContent.contact?.address,
            street: street.trim() || undefined,
            city: city.trim() || undefined,
            state: state.trim() || undefined,
          },
        },
        home: {
          ...existingContent.home,
          hero: {
            badgeText: heroBadgeText.trim() || undefined,
            headline: heroHeadline.trim(),
            subheadline: heroSubheadline.trim(),
            primaryCta: {
              label: heroPrimaryCtaLabel.trim(),
              href: heroPrimaryCtaHref.trim(),
            },
            secondaryCta: heroSecondaryCtaLabel.trim()
              ? {
                  label: heroSecondaryCtaLabel.trim(),
                  href: heroSecondaryCtaHref.trim() || '/contact',
                }
              : undefined,
            mediaUrl: heroMediaUrl.trim() || undefined,
          },
          features: existingContent.home?.features || {
            sectionTitle: 'Key Disciplines & Offerings',
            items: [
              {
                title: 'Core Specialty',
                description: 'Tailored solutions designed for highest performance.',
              },
            ],
          },
        },
      };

      const res = await fetch(`/api/businesses/${business.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          businessType: businessType.trim() || undefined,
          content: updatedContent,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save business');
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      router.refresh();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewHash = encodeUiHash(DEFAULT_UI_INDICES);

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl pb-16">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <Link
            href="/admin/businesses"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Business: {business.name}</h1>
            <p className="text-sm text-slate-500">
              Customize identity, branding, contact coordinates, and live preview layout.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href={`/${previewHash}/${slug}`}
            target="_blank"
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg transition-colors"
          >
            <span>Preview Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Button type="submit" isLoading={isSubmitting} className="flex items-center space-x-2">
            {saveSuccess ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
            <span>{saveSuccess ? 'Changes Saved!' : 'Save Business'}</span>
          </Button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200">
          {errorMessage}
        </div>
      )}

      {/* Section 1: Basic Information */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
        <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
          1. General Business Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Input
            label="Business Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="URL Slug *"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase())}
            helperText="Outreach URL: /[uiHash]/[businessSlug]"
            required
          />
        </div>

        {/* Business Type Selector & Inline Quick-Add */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Business Category / Vertical</label>
          <div className="flex gap-2">
            <select
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="">-- Select Vertical --</option>
              {availableTypes.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              placeholder="Or add new vertical"
              value={newTypeName}
              onChange={(e) => setNewTypeName(e.target.value)}
              className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCreateBusinessType}
              disabled={isAddingType || !newTypeName.trim()}
              className="inline-flex items-center space-x-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <Input
            label="Tagline / Short Description"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="e.g. Crafting bespoke spaces with timeless materials."
          />

          <Input
            label="Industry Label / Badge"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Architecture Atelier"
          />
        </div>
      </div>

      {/* Section 2: Contact Information */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
        <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
          2. Contact Details & Coordinates
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Input
            label="Contact Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="studio@example.com"
          />

          <Input
            label="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (555) 123-4567"
          />

          <Input
            label="WhatsApp Direct"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+15551234567"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Input
            label="Street Address"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="123 Main St, Suite 400"
          />

          <Input
            label="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Austin"
          />

          <Input
            label="State / Region"
            value={state}
            onChange={(e) => setState(e.target.value)}
            placeholder="TX"
          />
        </div>
      </div>

      {/* Section 3: Homepage Hero Section */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
        <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
          3. Homepage Hero Section
        </h2>

        <Input
          label="Headline *"
          value={heroHeadline}
          onChange={(e) => setHeroHeadline(e.target.value)}
          required
        />

        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700">Subheadline *</label>
          <textarea
            rows={3}
            value={heroSubheadline}
            onChange={(e) => setHeroSubheadline(e.target.value)}
            className="w-full border border-slate-300 rounded-lg p-3 text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            required
          />
        </div>

        <Input
          label="Hero Eyebrow / Badge Text (Optional)"
          value={heroBadgeText}
          onChange={(e) => setHeroBadgeText(e.target.value)}
          placeholder="e.g. 2026 Architectural Excellence Honoree"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Input
            label="Primary Button Label *"
            value={heroPrimaryCtaLabel}
            onChange={(e) => setHeroPrimaryCtaLabel(e.target.value)}
            required
          />
          <Input
            label="Primary Button Link *"
            value={heroPrimaryCtaHref}
            onChange={(e) => setHeroPrimaryCtaHref(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Input
            label="Secondary Button Label (Optional)"
            value={heroSecondaryCtaLabel}
            onChange={(e) => setHeroSecondaryCtaLabel(e.target.value)}
            placeholder="e.g. Book Consultation"
          />
          <Input
            label="Secondary Button Link"
            value={heroSecondaryCtaHref}
            onChange={(e) => setHeroSecondaryCtaHref(e.target.value)}
            placeholder="e.g. /contact"
          />
        </div>

        {/* Hero Visual Asset with Media Filtering */}
        <div className="pt-2">
          <MediaUploader
            label="Hero Visual Asset (Filtered by Vertical or Upload New)"
            businessType={businessType}
            currentValue={heroMediaUrl}
            onMediaSelected={(url) => setHeroMediaUrl(url)}
          />
        </div>
      </div>

      {/* Save Button Bar */}
      <div className="flex items-center justify-end space-x-3 pt-6 border-t border-slate-200">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push('/admin/businesses')}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting} className="flex items-center space-x-2">
          {saveSuccess ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
          <span>{saveSuccess ? 'Changes Saved!' : 'Save Business'}</span>
        </Button>
      </div>
    </form>
  );
}
