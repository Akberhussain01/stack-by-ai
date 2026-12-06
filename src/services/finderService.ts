import type { Category, Tool } from '@/types'
import { parsePrice } from '@/utils/format'

export interface FinderAnswers {
  need: string
  budget: 'free' | 'under10' | 'under25' | 'any'
  priority: 'quality' | 'speed' | 'price' | 'ease' | 'features'
  platform: string
}

export interface FinderPick {
  tool: Tool
  role: 'best' | 'alternative' | 'budget'
  reason: string
}

export function findStack(
  tools: Tool[],
  categories: Category[],
  premium: boolean,
  answers: FinderAnswers,
): FinderPick[] {
  const catName = categories.find((c) => c.slug === answers.need)?.name ?? answers.need

  let pool = tools.filter((t) => t.categories.includes(answers.need))
  if (!premium) pool = pool.filter((t) => !t.premiumOnly)
  if (pool.length === 0) return []

  if (answers.budget === 'free') pool = pool.filter((t) => t.freePlan)
  if (answers.budget === 'under10') {
    pool = pool.filter((t) => {
      if (t.freePlan) return true
      const p = parsePrice(t.priceFrom)
      return p !== null && p <= 10
    })
  }
  if (answers.budget === 'under25') {
    pool = pool.filter((t) => {
      if (t.freePlan) return true
      const p = parsePrice(t.priceFrom)
      return p !== null && p <= 25
    })
  }
  if (pool.length === 0) return []

  const scored = pool.map((tool) => {
    let score = tool.rating
    switch (answers.priority) {
      case 'quality':
        score = tool.rating * 2 + (tool.editorsChoice ? 0.7 : 0)
        break
      case 'speed':
        score = tool.rating * 1.4 + (tool.trending ? 0.6 : 0) + (tool.features.length >= 5 ? 0.6 : 0)
        break
      case 'price': {
        const price = parsePrice(tool.priceFrom)
        score = tool.freePlan ? 6 : price !== null ? Math.max(0, 10 - price) : 1
        score += tool.rating * 0.5
        break
      }
      case 'ease':
        score = tool.rating * 1.4 + (tool.freePlan ? 0.8 : 0) + (tool.platforms.length > 2 ? 0.3 : 0)
        break
      case 'features':
        score = tool.rating + tool.features.length * 0.7
        break
    }
    if (answers.platform !== 'any' && tool.platforms.includes(answers.platform as never)) score += 2.5
    return { tool, score }
  })
  scored.sort((a, b) => b.score - a.score)

  const picks: FinderPick[] = []
  const used = new Set<string>()

  const best = scored[0]
  used.add(best.tool.id)
  picks.push({
    tool: best.tool,
    role: 'best',
    reason: `Highest overall fit for ${catName} on our ${answers.priority} weighting, with a ${best.tool.rating.toFixed(1)} demo score. ${best.tool.tagline}`,
  })

  const alternative = scored.find((s) => !used.has(s.tool.id))
  if (alternative) {
    used.add(alternative.tool.id)
    picks.push({
      tool: alternative.tool,
      role: 'alternative',
      reason: `A strong alternative in ${catName} — notable for ${alternative.tool.features[0]?.toLowerCase() ?? 'its feature set'}.`,
    })
  }

  const budgetOrdered = [...scored]
    .filter((s) => !used.has(s.tool.id))
    .sort((a, b) => {
      const af = a.tool.freePlan ? 0 : 1
      const bf = b.tool.freePlan ? 0 : 1
      if (af !== bf) return af - bf
      return a.score - b.score
    })
  const budget = budgetOrdered[0]
  if (budget) {
    picks.push({
      tool: budget.tool,
      role: 'budget',
      reason: budget.tool.freePlan
        ? 'Has a free plan — the safest low-cost way to start.'
        : `${budget.tool.priceFrom} is the lowest entry price among the close matches.`,
    })
  }

  return picks
}
