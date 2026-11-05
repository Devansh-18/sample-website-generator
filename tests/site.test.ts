import { describe, it, expect } from 'vitest';
import { siteConfig, constructMetadata } from '../lib/config/site';

describe('Central Product & SEO Config', () => {
  it('has valid canonical platform properties', () => {
    expect(siteConfig.name).toBeDefined();
    expect(siteConfig.name.length).toBeGreaterThan(0);
    expect(siteConfig.description).toBeDefined();
    expect(siteConfig.url).toBeDefined();
    expect(siteConfig.logo.monogram).toBeDefined();
  });

  it('constructs default metadata correctly', () => {
    const meta = constructMetadata();
    expect(meta.title).toContain(siteConfig.name);
    expect(meta.description).toBe(siteConfig.description);
    expect(meta.openGraph?.siteName).toBe(siteConfig.name);
  });

  it('formats custom page title using canonical platform name', () => {
    const meta = constructMetadata({
      title: 'Apex Dentistry',
      description: 'Custom preview description',
    });
    expect(meta.title).toBe(`Apex Dentistry | ${siteConfig.name}`);
    expect(meta.description).toBe('Custom preview description');
  });

  it('applies noIndex robots directives when requested', () => {
    const meta = constructMetadata({ noIndex: true });
    expect(meta.robots).toEqual({ index: false, follow: false });
  });
});

