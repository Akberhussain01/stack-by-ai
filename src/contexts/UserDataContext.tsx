import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { ChatMessage, SavedComparison, UserData } from '@/types'
import { read, uid, write } from '@/services/storage'
import { todayKey } from '@/utils/format'
import { track } from '@/services/analyticsService'
import { useAuth } from './AuthContext'
import { useData } from './DataContext'

const EMPTY: UserData = {
  favorites: [],
  compare: [],
  recent: [],
  searches: [],
  assistantHistory: [],
  assistantUsage: { date: todayKey(), count: 0 },
  comparisons: [],
  assistantChat: [],
}

function storageKey(userId: string | null): string {
  return `sba.data.${userId ?? 'guest'}`
}

function load(userId: string | null): UserData {
  const stored = read<Partial<UserData>>(storageKey(userId), {})
  return {
    ...EMPTY,
    ...stored,
    assistantUsage: stored.assistantUsage ?? EMPTY.assistantUsage,
  }
}

export type FavoriteResult = 'added' | 'removed' | 'limit'
export type CompareResult = 'added' | 'removed' | 'limit' | 'exists'

interface UserDataApi {
  data: UserData
  favorites: string[]
  compare: string[]
  isFavorite: (slug: string) => boolean
  inCompare: (slug: string) => boolean
  toggleFavorite: (slug: string) => FavoriteResult
  addToCompare: (slug: string) => CompareResult
  setCompare: (slugs: string[]) => { added: number; limited: boolean }
  removeFromCompare: (slug: string) => void
  clearCompare: () => void
  recordSearch: (q: string) => void
  recordRecent: (slug: string) => void
  clearRecent: () => void
  recordAssistant: (q: string) => void
  assistantUsedToday: number
  canUseAssistant: boolean
  addComparison: (name: string, slugs: string[]) => SavedComparison
  removeComparison: (id: string) => void
  pushChat: (message: ChatMessage) => void
  clearChat: () => void
}

const UserDataContext = createContext<UserDataApi | null>(null)

export function UserDataProvider({ children }: { children: ReactNode }) {
  const { user, isPremium } = useAuth()
  const { settings } = useData()
  const [data, setData] = useState<UserData>(() => load(user?.id ?? null))
  const dataRef = useRef(data)

  useEffect(() => {
    const next = load(user?.id ?? null)
    dataRef.current = next
    setData(next)
  }, [user?.id])

  const update = useCallback(
    (fn: (prev: UserData) => UserData) => {
      const next = fn(dataRef.current)
      dataRef.current = next
      write(storageKey(user?.id ?? null), next)
      setData(next)
    },
    [user?.id],
  )

  const isFavorite = useCallback((slug: string) => data.favorites.includes(slug), [data.favorites])
  const inCompare = useCallback((slug: string) => data.compare.includes(slug), [data.compare])

  const toggleFavorite = useCallback(
    (slug: string): FavoriteResult => {
      if (data.favorites.includes(slug)) {
        update((prev) => ({ ...prev, favorites: prev.favorites.filter((f) => f !== slug) }))
        track('favorite_remove', { toolSlug: slug })
        return 'removed'
      }
      if (!isPremium && data.favorites.length >= settings.freeFavoritesLimit) return 'limit'
      update((prev) => ({ ...prev, favorites: [slug, ...prev.favorites] }))
      track('favorite_add', { toolSlug: slug })
      return 'added'
    },
    [data.favorites, update, isPremium, settings.freeFavoritesLimit],
  )

  const addToCompare = useCallback(
    (slug: string): CompareResult => {
      if (data.compare.includes(slug)) return 'exists'
      const limit = isPremium ? 4 : settings.freeCompareLimit
      if (data.compare.length >= limit) return 'limit'
      update((prev) => ({ ...prev, compare: [...prev.compare, slug] }))
      track('compare_add', { toolSlug: slug })
      return 'added'
    },
    [data.compare, update, isPremium, settings.freeCompareLimit],
  )

  const setCompare = useCallback(
    (slugs: string[]) => {
      const limit = isPremium ? 4 : settings.freeCompareLimit
      const unique = [...new Set(slugs)]
      const applied = unique.slice(0, limit)
      update((prev) => ({ ...prev, compare: applied }))
      return { added: applied.length, limited: unique.length > applied.length }
    },
    [update, isPremium, settings.freeCompareLimit],
  )

  const removeFromCompare = useCallback(
    (slug: string) => {
      update((prev) => ({ ...prev, compare: prev.compare.filter((c) => c !== slug) }))
    },
    [update],
  )

  const clearCompare = useCallback(() => {
    update((prev) => ({ ...prev, compare: [] }))
  }, [update])

  const recordSearch = useCallback(
    (q: string) => {
      const clean = q.trim()
      if (!clean) return
      update((prev) => ({
        ...prev,
        searches: [{ q: clean, ts: new Date().toISOString() }, ...prev.searches.filter((s) => s.q !== clean)].slice(0, 15),
      }))
    },
    [update],
  )

  const recordRecent = useCallback(
    (slug: string) => {
      update((prev) => ({
        ...prev,
        recent: [{ slug, ts: new Date().toISOString() }, ...prev.recent.filter((r) => r.slug !== slug)].slice(0, 12),
      }))
    },
    [update],
  )

  const clearRecent = useCallback(() => {
    update((prev) => ({ ...prev, recent: [] }))
  }, [update])

  const assistantUsedToday =
    data.assistantUsage.date === todayKey() ? data.assistantUsage.count : 0
  const canUseAssistant = isPremium || assistantUsedToday < settings.assistantDailyLimit

  const recordAssistant = useCallback(
    (q: string) => {
      const today = todayKey()
      update((prev) => {
        const count = prev.assistantUsage.date === today ? prev.assistantUsage.count + 1 : 1
        return {
          ...prev,
          assistantUsage: { date: today, count },
          assistantHistory: [{ q, ts: new Date().toISOString() }, ...prev.assistantHistory].slice(0, 20),
        }
      })
    },
    [update],
  )

  const addComparison = useCallback(
    (name: string, slugs: string[]): SavedComparison => {
      const comparison: SavedComparison = {
        id: uid('cmp_'),
        name,
        toolSlugs: slugs,
        createdAt: new Date().toISOString(),
      }
      update((prev) => ({ ...prev, comparisons: [comparison, ...prev.comparisons].slice(0, 20) }))
      return comparison
    },
    [update],
  )

  const removeComparison = useCallback(
    (id: string) => {
      update((prev) => ({ ...prev, comparisons: prev.comparisons.filter((c) => c.id !== id) }))
    },
    [update],
  )

  const pushChat = useCallback(
    (message: ChatMessage) => {
      update((prev) => ({ ...prev, assistantChat: [...prev.assistantChat, message].slice(-40) }))
    },
    [update],
  )

  const clearChat = useCallback(() => {
    update((prev) => ({ ...prev, assistantChat: [] }))
  }, [update])

  const value = useMemo<UserDataApi>(
    () => ({
      data,
      favorites: data.favorites,
      compare: data.compare,
      isFavorite,
      inCompare,
      toggleFavorite,
      addToCompare,
      setCompare,
      removeFromCompare,
      clearCompare,
      recordSearch,
      recordRecent,
      clearRecent,
      recordAssistant,
      assistantUsedToday,
      canUseAssistant,
      addComparison,
      removeComparison,
      pushChat,
      clearChat,
    }),
    [
      data,
      isFavorite,
      inCompare,
      toggleFavorite,
      addToCompare,
      setCompare,
      removeFromCompare,
      clearCompare,
      recordSearch,
      recordRecent,
      clearRecent,
      recordAssistant,
      assistantUsedToday,
      canUseAssistant,
      addComparison,
      removeComparison,
      pushChat,
      clearChat,
    ],
  )

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>
}

export function useUserData(): UserDataApi {
  const ctx = useContext(UserDataContext)
  if (!ctx) throw new Error('useUserData must be used inside UserDataProvider')
  return ctx
}
