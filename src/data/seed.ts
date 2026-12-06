import type { Platform, Tool } from '@/types'

type SeedInput = Pick<
  Tool,
  | 'name'
  | 'slug'
  | 'tagline'
  | 'description'
  | 'categories'
  | 'tags'
  | 'officialUrl'
  | 'pricing'
  | 'rating'
  | 'features'
  | 'pros'
  | 'cons'
  | 'useCases'
> &
  Partial<Tool>

/**
 * Seed rows are demonstration data: ratings and review counts are illustrative
 * aggregate scores, not verified user reviews. URLs point to official sites only;
 * no affiliate URLs are configured. Pricing is indicative and may change.
 */
export function mk(input: SeedInput): Tool {
  return {
    id: input.slug,
    affiliateUrl: null,
    affiliateEnabled: false,
    priceFrom: input.pricing === 'free' ? '' : 'Varies',
    freePlan: input.pricing !== 'paid',
    reviewCount: 1200,
    platforms: ['web'] as Platform[],
    trending: false,
    featured: false,
    sponsored: false,
    premiumOnly: false,
    editorsChoice: false,
    createdAt: '2024-06-01',
    updatedAt: '2026-09-01',
    ...input,
  }
}
