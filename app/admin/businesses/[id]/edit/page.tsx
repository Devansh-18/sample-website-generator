import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { getSessionFromCookie } from '@/lib/auth/session';
import { BusinessService } from '@/lib/services/business.service';
import { BusinessEditForm } from '@/components/admin/BusinessEditForm';

interface EditBusinessPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditBusinessPage({ params }: EditBusinessPageProps) {
  const session = await getSessionFromCookie();
  if (!session) {
    redirect('/auth/login');
  }

  const { id } = await params;

  try {
    const business = await BusinessService.getBusinessById(id, {
      userId: session.userId,
      role: session.role,
    });

    return <BusinessEditForm business={business} />;
  } catch {
    notFound();
  }
}

