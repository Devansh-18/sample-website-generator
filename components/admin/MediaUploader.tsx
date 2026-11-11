'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  FolderOpen,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_MEDIA_SIZE_BYTES,
  MediaOutput,
} from '@/lib/contracts/media.contract';

interface MediaUploaderProps {
  onMediaUploaded?: (media: MediaOutput) => void;
  onMediaSelected?: (url: string) => void;
  folder?: string;
  label?: string;
  businessType?: string;
  currentValue?: string;
}

export function MediaUploader({
  onMediaUploaded,
  onMediaSelected,
  folder = 'businesses',
  label = 'Media Asset',
  businessType,
  currentValue,
}: MediaUploaderProps) {
  const [activeTab, setActiveTab] = useState<'saved' | 'upload'>('saved');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedUrl, setSelectedUrl] = useState<string>(currentValue || '');
  const [savedMedia, setSavedMedia] = useState<MediaOutput[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSelectedUrl(currentValue || '');
  }, [currentValue]);

  // Fetch saved media filtered by businessType
  useEffect(() => {
    let isMounted = true;
    const fetchSaved = async () => {
      setIsLoadingSaved(true);
      try {
        const query = businessType ? `?businessType=${encodeURIComponent(businessType)}` : '';
        const res = await fetch(`/api/media${query}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setSavedMedia(data.media || []);
            // If no saved media found for this business type, default to upload tab
            if (data.media?.length === 0) {
              setActiveTab('upload');
            }
          }
        }
      } catch {
        // Soft error, user can still upload
      } finally {
        if (isMounted) setIsLoadingSaved(false);
      }
    };

    fetchSaved();
    return () => {
      isMounted = false;
    };
  }, [businessType]);

  const handleSelectMedia = (media: MediaOutput) => {
    setSelectedUrl(media.secureUrl);
    if (onMediaSelected) onMediaSelected(media.secureUrl);
    if (onMediaUploaded) onMediaUploaded(media);
  };

  const handleDeleteSavedMedia = async (item: MediaOutput) => {
    if (!confirm('Are you sure you want to permanently delete this photo from cloud storage?')) {
      return;
    }
    try {
      const res = await fetch(`/api/media?id=${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to delete media asset');
        return;
      }
      setSavedMedia((prev) => prev.filter((m) => m.id !== item.id));
      if (selectedUrl === item.secureUrl) {
        setSelectedUrl('');
        if (onMediaSelected) onMediaSelected('');
      }
    } catch {
      alert('Network error while deleting media asset');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);

    // 1. Client-Side Format Validation: Images only, NO videos
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as typeof ALLOWED_IMAGE_MIME_TYPES[number])) {
      setErrorMessage(
        'Invalid file type. Only JPEG, PNG, WebP, and SVG images are allowed. Videos are strictly disallowed.'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // 2. Client-Side Sizing Validation: Max 5MB
    if (file.size > MAX_MEDIA_SIZE_BYTES) {
      setErrorMessage(
        `File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds the strict 5MB limit.`
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);

    try {
      // 3. Request signature from server
      const signRes = await fetch('/api/upload/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          fileType: file.type,
          fileSize: file.size,
          folder,
        }),
      });

      if (!signRes.ok) {
        const errData = await signRes.json();
        throw new Error(errData.error || 'Failed to sign upload request');
      }

      const signData = await signRes.json();

      // 4. Direct client-side upload to Cloudinary
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signData.apiKey);
      formData.append('timestamp', String(signData.timestamp));
      formData.append('signature', signData.signature);
      formData.append('folder', signData.folder);

      const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`;
      const cloudRes = await fetch(cloudinaryUrl, {
        method: 'POST',
        body: formData,
      });

      if (!cloudRes.ok) {
        const cloudErr = await cloudRes.json();
        throw new Error(cloudErr.error?.message || 'Cloudinary upload failed');
      }

      const cloudData = await cloudRes.json();

      // 5. Persist asset in normalized Media collection with businessTypes tagging
      const mediaRes = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publicId: cloudData.public_id,
          provider: 'cloudinary',
          url: cloudData.url,
          secureUrl: cloudData.secure_url,
          format: cloudData.format || file.type.split('/')[1] || 'png',
          width: cloudData.width,
          height: cloudData.height,
          bytes: cloudData.bytes,
          alt: file.name,
          businessTypes: businessType ? [businessType] : [],
        }),
      });

      if (!mediaRes.ok) {
        const mediaErr = await mediaRes.json();
        throw new Error(mediaErr.error || 'Failed to save media metadata');
      }

      const { media } = await mediaRes.json();
      setSelectedUrl(media.secureUrl);
      setSavedMedia((prev) => [media, ...prev]);
      if (onMediaUploaded) onMediaUploaded(media);
      if (onMediaSelected) onMediaSelected(media.secureUrl);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700">{label}</label>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`px-3 py-1 rounded-md transition-colors ${
              activeTab === 'saved'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Saved Assets {savedMedia.length > 0 && `(${savedMedia.length})`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-3 py-1 rounded-md transition-colors ${
              activeTab === 'upload'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Upload New
          </button>
        </div>
      </div>

      {/* Selected Media Indicator */}
      {selectedUrl && (
        <div className="flex items-center space-x-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
          <div className="h-12 w-12 rounded-md border border-emerald-300 overflow-hidden shrink-0 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selectedUrl} alt="Selected preview" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 truncate">
            <p className="font-semibold text-emerald-900">Active Asset Attached</p>
            <p className="text-emerald-700 truncate font-mono text-[11px]">{selectedUrl}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedUrl('');
              if (onMediaSelected) onMediaSelected('');
            }}
            className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline cursor-pointer shrink-0"
          >
            Clear
          </button>
        </div>
      )}

      {/* Tab 1: Saved Media Grid */}
      {activeTab === 'saved' && (
        <div className="space-y-2">
          {isLoadingSaved ? (
            <div className="py-8 text-center text-xs text-slate-400 flex items-center justify-center space-x-2">
              <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
              <span>Loading saved media for {businessType || 'all verticals'}...</span>
            </div>
          ) : savedMedia.length === 0 ? (
            <div className="py-8 text-center border-2 border-dashed border-slate-200 rounded-lg space-y-2">
              <FolderOpen className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500">
                No saved assets yet{businessType ? ` for ${businessType}` : ''}.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline"
              >
                Upload an asset now
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto p-1 border border-slate-200 rounded-lg">
              {savedMedia.map((item) => {
                const isSelected = selectedUrl === item.secureUrl;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectMedia(item)}
                    className={`group relative rounded-md overflow-hidden aspect-video border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-600 ring-2 ring-emerald-400'
                        : 'border-transparent hover:border-slate-300'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.secureUrl}
                      alt={item.alt || 'Asset'}
                      className="w-full h-full object-cover"
                    />
                    {isSelected && (
                      <div className="absolute top-1 right-1 bg-emerald-600 text-white rounded-full p-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                    )}
                    <button
                      type="button"
                      title="Permanently delete from cloud storage"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSavedMedia(item);
                      }}
                      className="absolute bottom-1 right-1 p-1 bg-red-600/90 hover:bg-red-700 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity shadow-xs"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Upload New Media */}
      {activeTab === 'upload' && (
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${
            isUploading
              ? 'border-indigo-300 bg-indigo-50/50 cursor-wait'
              : 'border-slate-300 hover:border-indigo-500 hover:bg-slate-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            onChange={handleFileChange}
            disabled={isUploading}
            className="hidden"
          />

          {isUploading ? (
            <div className="flex flex-col items-center space-y-2 text-indigo-600">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p className="text-sm font-medium">Uploading securely to Cloudinary...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-2 text-center">
              <UploadCloud className="w-8 h-8 text-slate-400" />
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Click to browse or drag & drop image
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  JPEG, PNG, WebP, SVG up to 5MB (Videos disallowed)
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center space-x-2 text-xs text-red-600 bg-red-50 p-2.5 rounded-md border border-red-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
