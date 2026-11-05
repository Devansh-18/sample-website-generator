'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MediaUploader } from './MediaUploader';
import { CreateBusinessInputSchema } from '@/lib/contracts/business.contract';
import { MediaOutput } from '@/lib/contracts/media.contract';
import { Plus, Tag } from 'lucide-react';

export function BusinessForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [availableTypes, setAvailableTypes] = useState<{ id: string; name: string }[]>([]);
  const [newTypeName, setNewTypeName] = useState('');
  const [isAddingType, setIsAddingType] = useState(false);
  const [uploadedLogo, setUploadedLogo] = useState<MediaOutput | null>(null);
  const [errors, setErrors] = useState<{ name?: string; slug?: string; global?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch registered business types
  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const res = await fetch('/api/business-types');
        if (res.ok) {
          const data = await res.json();
          setAvailableTypes(data.businessTypes || []);
          if (data.businessTypes?.length > 0 && !businessType) {
            setBusinessType(data.businessTypes[0].name);
          }
        }
      } catch {
        // Fallback or empty
      }
    };
    fetchTypes();
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    const generated = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setSlug(generated);
  };

  const handleCreateBusinessType = async (e: React.MouseEvent) => {
    e.preventDefault();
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
      alert('Network error adding business type');
    } finally {
      setIsAddingType(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const validation = CreateBusinessInputSchema.safeParse({
      name,
      slug,
      businessType: businessType || undefined,
    });

    if (!validation.success) {
      const fieldErrors: { name?: string; slug?: string } = {};
      validation.error.issues.forEach((err) => {
        if (err.path[0] === 'name') fieldErrors.name = err.message;
        if (err.path[0] === 'slug') fieldErrors.slug = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/businesses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: validation.data.name,
          slug: validation.data.slug,
          businessType: validation.data.businessType,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create business');
      }

      router.push('/admin/businesses');
      router.refresh();
    } catch (err) {
      setErrors({ global: err instanceof Error ? err.message : 'An error occurred' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl bg-white p-8 rounded-xl border border-slate-200 shadow-xs">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Add New Business</h2>
        <p className="text-sm text-slate-500 mt-1">
          Create a business identity and assign its vertical for targeted fallbacks and media filtering.
        </p>
      </div>

      {errors.global && (
        <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
          {errors.global}
        </div>
      )}

      <Input
        label="Business Name *"
        placeholder="e.g. Apex Modern Architecture"
        value={name}
        onChange={handleNameChange}
        error={errors.name}
        required
      />

      <Input
        label="URL Slug *"
        placeholder="e.g. apex-modern-architecture"
        value={slug}
        onChange={(e) => setSlug(e.target.value.toLowerCase())}
        error={errors.slug}
        helperText="Used in outreach URLs: /[uiHash]/[businessSlug]"
        required
      />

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

        {/* Quick add new vertical */}
        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            placeholder="Or type a new vertical (e.g. Artisanal Cafe)"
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

      <div className="pt-2">
        <MediaUploader
          label="Business Media Asset (Filtered by Vertical)"
          businessType={businessType}
          onMediaUploaded={(media) => setUploadedLogo(media)}
        />
        {uploadedLogo && (
          <p className="text-xs text-slate-500 mt-1">
            Media reference saved in database.
          </p>
        )}
      </div>

      <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push('/admin/businesses')}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Create Business
        </Button>
      </div>
    </form>
  );
}
