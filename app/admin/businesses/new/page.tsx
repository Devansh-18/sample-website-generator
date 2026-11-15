import React from 'react';
import { BusinessForm } from '@/components/admin/BusinessForm';
import { JsonBusinessCreator } from '@/components/admin/JsonBusinessCreator';

interface NewBusinessPageProps {
  searchParams?: Promise<{ mode?: string }>;
}

export default async function NewBusinessPage({ searchParams }: NewBusinessPageProps) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const isJsonMode = resolvedParams?.mode === 'json';

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 sm:px-6">
      {isJsonMode ? <JsonBusinessCreator /> : <BusinessForm />}
    </div>
  );
}
