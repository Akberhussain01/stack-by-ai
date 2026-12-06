import type { Category, SearchFilters, SortKey, Tool } from '@/types'

const STOP_WORDS = new Set([
  'ai', 'the', 'a', 'an', 'for', 'to', 'of', 'and', 'with', 'my', 'me', 'i', 'need',
  'best', 'is', 'what', 'which', 'can', 'on', 'in', 'that', 'it', 'do', 'you', 'help',
  'want', 'looking', 'something', 'tool', 'tools', 'app', 'apps', 'using', 'use',
])

export function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^a-z0-9$+.]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t))
}

function haystack(tool: Tool, categoryNames: Record<string, string>): string[] {
  const cats = tool.categories.map((c) => categoryNames[c] ?? c)
  return [
    tool.name,
    tool.tagline,
    tool.description,
    ...tool.tags,
    ...tool.features,
    ...tool.useCases,
    ...cats,
    tool.pricing,
    ...tool.platforms,
  ].map((s) => s.toLowerCase())
}

export function scoreTool(
  tool: Tool,
  query: string,
  categoryNames: Record<string, string>,
): number {
  const tokens = tokenize(query)
  if (tokens.length === 0) {
    return tool.trending ? 4 : 2
  }
  const name = tool.name.toLowerCase()
  const cats = tool.categories.map((c) => (categoryNames[c] ?? c).toLowerCase())
  const tags = tool.tags.map((t) => t.toLowerCase())
  const uses = tool.useCases.map((u) => u.toLowerCase())
  const feats = tool.features.map((f) => f.toLowerCase())
  const desc = `${tool.tagline} ${tool.description}`.toLowerCase()

  let score = 0
  for (const rawToken of tokens) {
    const stem = rawToken.replace(/s$/, '')
    const variants =
      stem !== rawToken && stem.length >= 4 && !rawToken.endsWith('ss')
        ? [rawToken, stem]
        : [rawToken]
    let best = 0
    for (const token of variants) {
      let s = 0
      if (name === token) s = 14
      else if (name.startsWith(token)) s = 13
      else if (name.includes(token)) s = 11
      else if (cats.some((c) => c.includes(token))) s = 9
      else if (tags.some((t) => t.includes(token))) s = 6
      else if (uses.some((u) => u.includes(token))) s = 5
      else if (feats.some((f) => f.includes(token))) s = 4
      else if (desc.includes(token)) s = 2.5
      else if (haystack(tool, categoryNames).some((h) => h.includes(token))) s = 1
      if (s > best) best = s
    }
    score += best
  }
  if (score > 0) {
    score += tool.rating * 0.6
    if (tool.trending) score += 1.2
    if (tool.editorsChoice) score += 0.6
    if (tokenize(query).includes('free') && tool.freePlan) score += 4
  }
  return score
}

export function sortTools(tools: Tool[], sort: SortKey): Tool[] {
  const arr = [...tools]
  switch (sort) {
    case 'popular':
      return arr.sort((a, b) => b.reviewCount - a.reviewCount)
    case 'rating':
      return arr.sort((a, b) => b.rating - a.rating)
    case 'newest':
      return arr.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    default:
      return arr
  }
}

export function searchTools(
  tools: Tool[],
  filters: SearchFilters,
  categories: Category[],
): Tool[] {
  const categoryNames: Record<string, string> = {}
  for (const c of categories) categoryNames[c.slug] = c.name

  const q = filters.query.trim()
  let result = tools

  if (filters.category) {
    result = result.filter((t) => t.categories.includes(filters.category!))
  }
  if (filters.pricing.length > 0) {
    result = result.filter((t) => filters.pricing.includes(t.pricing))
  }
  if (filters.minRating > 0) {
    result = result.filter((t) => t.rating >= filters.minRating)
  }
  if (filters.platform) {
    result = result.filter((t) => t.platforms.includes(filters.platform!))
  }

  if (q) {
    const scored = result
      .map((tool) => ({ tool, score: scoreTool(tool, q, categoryNames) }))
      .filter((x) => x.score > 0)
    if (filters.sort === 'relevance' || filters.sort === 'popular') {
      scored.sort((a, b) =>
        filters.sort === 'popular'
          ? b.tool.reviewCount - a.tool.reviewCount
          : b.score - a.score,
      )
    } else {
      return sortTools(
        scored.map((x) => x.tool),
        filters.sort,
      )
    }
    return scored.map((x) => x.tool)
  }

  if (filters.sort === 'relevance') {
    result = sortTools(result, 'popular')
  } else {
    result = sortTools(result, filters.sort)
  }
  return result
}

export function buildSuggestions(
  tools: Tool[],
  categories: Category[],
  query: string,
  limit = 7,
): { label: string; type: 'tool' | 'category' | 'query'; to: string }[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const out: { label: string; type: 'tool' | 'category' | 'query'; to: string }[] = []

  for (const t of tools) {
    if (t.name.toLowerCase().includes(q)) {
      out.push({ label: t.name, type: 'tool', to: `/ai/${t.slug}` })
    }
    if (out.length >= limit) break
  }
  for (const c of categories) {
    if (out.length >= limit) break
    if (
      c.name.toLowerCase().includes(q) ||
      c.slug.includes(q) ||
      c.blurb.toLowerCase().includes(q)
    ) {
      out.push({ label: c.name, type: 'category', to: `/category/${c.slug}` })
    }
  }
  if (out.length < limit) {
    out.push({ label: `Search all results for “${query.trim()}”`, type: 'query', to: `/search?q=${encodeURIComponent(query.trim())}` })
  }
  return out.slice(0, limit)
}
