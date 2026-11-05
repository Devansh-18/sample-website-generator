import React from 'react';
import { getSessionFromCookie } from '@/lib/auth/session';
import { decodeUiHash } from '@/lib/ui-hash';
import { getThemeByIndex } from '@/lib/registries/themes';
import { getFontByIndex } from '@/lib/registries/fonts';
import { getRadiusByIndex } from '@/lib/registries/components';
import { LivePreviewToolbar } from '@/components/admin/LivePreviewToolbar';

export const dynamic = 'force-dynamic';

interface DynamicLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    uiHash: string;
    businessSlug: string;
  }>;
}

export default async function DynamicWebsiteLayout({
  children,
  params,
}: DynamicLayoutProps) {
  const { uiHash, businessSlug } = await params;

  // 1. Decode the compact short hash into UI dimensions
  const indices = decodeUiHash(uiHash);
  const theme = getThemeByIndex(indices.themeIndex);
  const font = getFontByIndex(indices.fontIndex);
  const radius = getRadiusByIndex(indices.radiusIndex);

  // 2. Check for admin session to mount live toolbar
  const session = await getSessionFromCookie();
  const isAdmin = Boolean(session && (session.role === 'admin' || session.role === 'super_admin'));

  // 3. Construct CSS variable style payload
  const themeStyles = {
    ...theme.cssVariables,
    '--radius': radius.value,
  } as React.CSSProperties;

  return (
    <div
      style={themeStyles}
      className={`min-h-screen bg-(--background) text-(--text) transition-colors duration-200 ${font.variables} ${font.bodyClass}`}
    >
      {/* Session-Aware Admin Live Toolbar (Mounted exclusively for authenticated admins) */}
      {isAdmin && (
        <LivePreviewToolbar
          currentHash={uiHash}
          businessSlug={businessSlug}
        />
      )}

      {/* Main Website Container */}
      <div className="flex flex-col min-h-screen">
        {children}
      </div>
    </div>
  );
}
