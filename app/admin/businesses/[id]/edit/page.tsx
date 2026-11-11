import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { getSessionFromCookie } from '@/lib/auth/session';
import { BusinessService } from '@/lib/services/business.service';
import { BusinessForm } from '@/components/admin/BusinessForm';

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

    const [home, about, catalog] = await Promise.all([
      BusinessService.getHomeContent(id),
      BusinessService.getAboutContent(id),
      BusinessService.getCatalog(id),
    ]);

    // Convert to plain objects to ensure zero serialization issues across Server/Client boundary
    const plainBusiness = JSON.parse(JSON.stringify(business));
    const plainHome = home ? JSON.parse(JSON.stringify(home)) : null;
    const plainAbout = about ? JSON.parse(JSON.stringify(about)) : null;
    const plainCatalog = catalog ? JSON.parse(JSON.stringify(catalog)) : null;

    return (
      <div className="max-w-5xl mx-auto py-6 px-4 sm:px-6">
        <BusinessForm
          initialBusiness={plainBusiness}
          initialHome={plainHome}
          initialAbout={plainAbout}
          initialCatalog={plainCatalog}
        />
      </div>
    );
  } catch {
    notFound();
  }
}

