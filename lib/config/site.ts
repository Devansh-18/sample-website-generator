import type { Metadata } from 'next';

export const siteConfig = {
  name: 'Sample Engine',
  shortName: 'SE',
  description: 'On-demand, multi-tenant sample website generation engine for sales outreach at scale.',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  ogImage: '/og-image.png',
  logo: {
    src: '/logo.svg',
    alt: 'Sample Engine Logo',
    monogram: 'SE',
  },
  contact: {
    supportEmail: 'support@sampleengine.dev',
  },
  creator: 'Devansh',
  keywords: [
    'sample website generator',
    'sales outreach',
    'multi-tenant previews',
    'design tokens',
    'tailwind css',
    'next.js app router',
  ],
};

export type SiteConfig = typeof siteConfig;

interface ConstructMetadataProps {
  title?: string;
  description?: string;
  image?: string;
  icons?: string;
  noIndex?: boolean;
}

export function constructMetadata({
  title,
  description = siteConfig.description,
  image = siteConfig.ogImage,
  icons = '/favicon.ico',
  noIndex = false,
}: ConstructMetadataProps = {}): Metadata {
  return {
    title: title ? `${title} | ${siteConfig.name}` : `${siteConfig.name} - Hyper-Personalized Website Engine`,
    description,
    openGraph: {
      title: title ? `${title} | ${siteConfig.name}` : siteConfig.name,
      description,
      images: [
        {
          url: image,
        },
      ],
      siteName: siteConfig.name,
    },
    twitter: {
      card: 'summary_large_image',
      title: title ? `${title} | ${siteConfig.name}` : siteConfig.name,
      description,
      images: [image],
      creator: siteConfig.creator,
    },
    icons,
    metadataBase: new URL(siteConfig.url),
    ...(noIndex && {
      robots: {
        index: false,
        follow: false,
      },
    }),
  };
}

