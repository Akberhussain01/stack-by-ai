export type Pricing = 'free' | 'freemium' | 'paid'

export type Platform =
  | 'web'
  | 'ios'
  | 'android'
  | 'windows'
  | 'mac'
  | 'linux'
  | 'api'
  | 'browser'
  | 'discord'

export interface Tool {
  id: string
  name: string
  slug: string
  tagline: string
  description: string
  categories: string[]
  tags: string[]
  officialUrl: string
  affiliateUrl: string | null
  affiliateEnabled: boolean
  pricing: Pricing
  priceFrom: string
  freePlan: boolean
  rating: number
  reviewCount: number
  features: string[]
  pros: string[]
  cons: string[]
  useCases: string[]
  platforms: Platform[]
  trending: boolean
  featured: boolean
  sponsored: boolean
  premiumOnly: boolean
  editorsChoice: boolean
  createdAt: string
  updatedAt: string
}

export interface Category {
  slug: string
  name: string
  emoji: string
  blurb: string
  description: string
  colors: [string, string]
}

export interface Collection {
  slug: string
  title: string
  description: string
  toolSlugs: string[]
  premiumOnly: boolean
  colors: [string, string]
}

export interface Review {
  id: string
  toolSlug: string
  userId: string
  userName: string
  rating: number
  text: string
  createdAt: string
}

export interface AppUser {
  id: string
  name: string
  email: string
  role: 'user' | 'admin'
  plan: 'free' | 'premium'
  status: 'active' | 'suspended'
  createdAt: string
  passwordHash: string
  salt: string
}

export type SessionUser = Omit<AppUser, 'passwordHash' | 'salt'>

export interface Subscription {
  id: string
  userId: string
  userName: string
  plan: 'premium'
  status: 'active' | 'canceled' | 'expired'
  provider: string
  subscriptionId: string
  startedAt: string
  expiresAt: string
  amountCents: number
  currency: string
}

export interface AppSettings {
  assistantDailyLimit: number
  freeFavoritesLimit: number
  freeCompareLimit: number
  premiumPrice: number
  billingPeriod: 'month' | 'year'
  redirectEnabled: boolean
  redirectCountdown: number
}

export type EventType =
  | 'tool_view'
  | 'tool_click'
  | 'search'
  | 'assistant'
  | 'favorite_add'
  | 'favorite_remove'
  | 'compare_add'
  | 'premium_conversion'
  | 'affiliate_click'
  | 'sponsored_click'
  | 'review_add'
  | 'admin_action'
  | 'signup'
  | 'login'
  | 'finder_complete'

export interface AnalyticsEvent {
  id: string
  type: EventType
  toolSlug?: string
  query?: string
  detail?: string
  ts: string
}

export interface SavedComparison {
  id: string
  name: string
  toolSlugs: string[]
  createdAt: string
}

export interface RecentItem {
  slug: string
  ts: string
}

export interface SearchRecord {
  q: string
  ts: string
}

export interface ChatToolRec {
  slug: string
  label: string
  reason: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  ts: string
  recs?: ChatToolRec[]
  options?: string[]
  compareSlugs?: string[]
}

export interface UserData {
  favorites: string[]
  compare: string[]
  recent: RecentItem[]
  searches: SearchRecord[]
  assistantHistory: SearchRecord[]
  assistantUsage: { date: string; count: number }
  comparisons: SavedComparison[]
  assistantChat: ChatMessage[]
}

export type SortKey = 'relevance' | 'popular' | 'rating' | 'newest'

export interface SearchFilters {
  query: string
  pricing: Pricing[]
  minRating: number
  sort: SortKey
  category?: string
  platform?: Platform
}
