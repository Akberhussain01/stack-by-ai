import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { AppSettings, Category, Collection, Review, Tool } from '@/types'
import { seedTools } from '@/data/tools'
import { seedCategories } from '@/data/categories'
import { seedCollections } from '@/data/collections'
import { read, write } from '@/services/storage'
import { getSettings, saveSettings } from '@/services/settingsService'

interface Catalog {
  tools: Tool[]
  categories: Category[]
  collections: Collection[]
  reviews: Review[]
}

const KEY = 'sba.catalog'

function loadCatalog(): Catalog {
  const stored = read<Catalog | null>(KEY, null)
  if (stored && Array.isArray(stored.tools) && stored.tools.length > 0) {
    return {
      tools: stored.tools,
      categories: stored.categories ?? seedCategories,
      collections: stored.collections ?? seedCollections,
      reviews: stored.reviews ?? [],
    }
  }
  return { tools: seedTools, categories: seedCategories, collections: seedCollections, reviews: [] }
}

interface DataApi extends Catalog {
  settings: AppSettings
  getTool: (slug: string) => Tool | undefined
  getCategory: (slug: string) => Category | undefined
  addTool: (tool: Tool) => void
  updateTool: (id: string, patch: Partial<Tool>) => void
  deleteTool: (id: string) => void
  addCategory: (category: Category) => void
  updateCategory: (slug: string, patch: Partial<Category>) => void
  deleteCategory: (slug: string) => void
  addCollection: (collection: Collection) => void
  updateCollection: (slug: string, patch: Partial<Collection>) => void
  deleteCollection: (slug: string) => void
  upsertReview: (review: Review) => void
  deleteReview: (id: string) => void
  updateSettings: (settings: AppSettings) => void
}

const DataContext = createContext<DataApi | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog>(() => loadCatalog())
  const [settings, setSettings] = useState<AppSettings>(() => getSettings())

  const persist = useCallback((next: Catalog) => {
    setCatalog(next)
    write(KEY, next)
  }, [])

  const getTool = useCallback(
    (slug: string) => catalog.tools.find((t) => t.slug === slug),
    [catalog.tools],
  )
  const getCategory = useCallback(
    (slug: string) => catalog.categories.find((c) => c.slug === slug),
    [catalog.categories],
  )

  const addTool = useCallback(
    (tool: Tool) => {
      if (catalog.tools.some((t) => t.slug === tool.slug)) {
        throw new Error('A tool with this slug already exists.')
      }
      persist({ ...catalog, tools: [tool, ...catalog.tools] })
    },
    [catalog, persist],
  )

  const updateTool = useCallback(
    (id: string, patch: Partial<Tool>) => {
      persist({
        ...catalog,
        tools: catalog.tools.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })
    },
    [catalog, persist],
  )

  const deleteTool = useCallback(
    (id: string) => {
      persist({ ...catalog, tools: catalog.tools.filter((t) => t.id !== id) })
    },
    [catalog, persist],
  )

  const addCategory = useCallback(
    (category: Category) => {
      if (catalog.categories.some((c) => c.slug === category.slug)) {
        throw new Error('A category with this slug already exists.')
      }
      persist({ ...catalog, categories: [...catalog.categories, category] })
    },
    [catalog, persist],
  )

  const updateCategory = useCallback(
    (slug: string, patch: Partial<Category>) => {
      persist({
        ...catalog,
        categories: catalog.categories.map((c) => (c.slug === slug ? { ...c, ...patch } : c)),
      })
    },
    [catalog, persist],
  )

  const deleteCategory = useCallback(
    (slug: string) => {
      persist({
        ...catalog,
        categories: catalog.categories.filter((c) => c.slug !== slug),
      })
    },
    [catalog, persist],
  )

  const addCollection = useCallback(
    (collection: Collection) => {
      if (catalog.collections.some((c) => c.slug === collection.slug)) {
        throw new Error('A collection with this slug already exists.')
      }
      persist({ ...catalog, collections: [...catalog.collections, collection] })
    },
    [catalog, persist],
  )

  const updateCollection = useCallback(
    (slug: string, patch: Partial<Collection>) => {
      persist({
        ...catalog,
        collections: catalog.collections.map((c) => (c.slug === slug ? { ...c, ...patch } : c)),
      })
    },
    [catalog, persist],
  )

  const deleteCollection = useCallback(
    (slug: string) => {
      persist({
        ...catalog,
        collections: catalog.collections.filter((c) => c.slug !== slug),
      })
    },
    [catalog, persist],
  )

  const upsertReview = useCallback(
    (review: Review) => {
      const filtered = catalog.reviews.filter(
        (r) => !(r.userId === review.userId && r.toolSlug === review.toolSlug),
      )
      persist({ ...catalog, reviews: [review, ...filtered] })
    },
    [catalog, persist],
  )

  const deleteReview = useCallback(
    (id: string) => {
      persist({ ...catalog, reviews: catalog.reviews.filter((r) => r.id !== id) })
    },
    [catalog, persist],
  )

  const updateSettings = useCallback((next: AppSettings) => {
    saveSettings(next)
    setSettings(next)
  }, [])

  const value = useMemo<DataApi>(
    () => ({
      ...catalog,
      settings,
      getTool,
      getCategory,
      addTool,
      updateTool,
      deleteTool,
      addCategory,
      updateCategory,
      deleteCategory,
      addCollection,
      updateCollection,
      deleteCollection,
      upsertReview,
      deleteReview,
      updateSettings,
    }),
    [
      catalog,
      settings,
      getTool,
      getCategory,
      addTool,
      updateTool,
      deleteTool,
      addCategory,
      updateCategory,
      deleteCategory,
      addCollection,
      updateCollection,
      deleteCollection,
      upsertReview,
      deleteReview,
      updateSettings,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataApi {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used inside DataProvider')
  return ctx
}
