/**
 * Intelligent Fallback Media Resolver
 * Provides reliable, high-resolution Unsplash images categorized by business type
 * to guarantee that websites never render broken or missing imagery.
 */

const FALLBACK_MEDIA_MAP: Record<string, { hero: string; card: string; showcase: string }> = {
  restaurant: {
    hero: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    card: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    showcase: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
  },
  cafe: {
    hero: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80',
    card: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
    showcase: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=80',
  },
  architecture: {
    hero: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    card: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    showcase: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
  },
  gym: {
    hero: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
    card: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    showcase: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1200&q=80',
  },
  general: {
    hero: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    card: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80',
    showcase: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
  },
};

export function getFallbackImage(
  businessType?: string,
  context: 'hero' | 'card' | 'showcase' | 'spotlight' = 'hero'
): string {
  const norm = (businessType || '').toLowerCase();
  let key = 'general';

  if (norm.includes('restaurant') || norm.includes('food') || norm.includes('dining')) {
    key = 'restaurant';
  } else if (norm.includes('cafe') || norm.includes('coffee') || norm.includes('bakery')) {
    key = 'cafe';
  } else if (norm.includes('architect') || norm.includes('design') || norm.includes('studio') || norm.includes('build')) {
    key = 'architecture';
  } else if (norm.includes('gym') || norm.includes('fitness') || norm.includes('health') || norm.includes('yoga')) {
    key = 'gym';
  }

  const effectiveContext = context === 'spotlight' ? 'showcase' : context;
  return FALLBACK_MEDIA_MAP[key]?.[effectiveContext] || FALLBACK_MEDIA_MAP.general[effectiveContext];
}
