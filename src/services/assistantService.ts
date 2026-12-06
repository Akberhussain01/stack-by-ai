import type { Category, ChatToolRec, Platform, Tool } from '@/types'
import { scoreTool } from '@/utils/search'

export interface AssistantReply {
  text: string
  recs?: ChatToolRec[]
  options?: string[]
  compareSlugs?: string[]
}

interface Intent {
  categories: { slug: string; weight: number }[]
  freeIntent: boolean
  platform?: Platform
  subtypeHit: boolean
}

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  assistants: ['assistant', 'chatbot', 'chat', 'general purpose', 'gpt', 'everyday ai'],
  coding: ['code', 'coding', 'programming', 'developer', 'dev', 'software', 'python', 'javascript', 'typescript', 'react', 'debug', 'refactor', 'frontend', 'backend', 'app', 'website', 'web development'],
  image: ['image', 'picture', 'art', 'illustration', 'design', 'graphic', 'logo', 'visual', 'thumbnail', 'poster'],
  video: ['video', 'youtube', 'film', 'clip', 'reel', 'tiktok', 'editing footage', 'avatar video', 'presenter', 'animation', 'vfx'],
  'music-audio': ['music', 'song', 'audio', 'sound', 'beat', 'soundtrack', 'podcast music'],
  writing: ['writing', 'write', 'copywriting', 'blog', 'email', 'article', 'grammar', 'paraphrase', 'content'],
  research: ['research', 'paper', 'academic', 'literature', 'citations', 'sources', 'study literature'],
  data: ['data', 'analytics', 'spreadsheet', 'excel', 'csv', 'chart', 'dashboard', 'statistics', 'dataset'],
  education: ['student', 'homework', 'tutor', 'school', 'college', 'math', 'exam', 'learning', 'study'],
  business: ['business', 'startup', 'enterprise', 'operations', 'crm', 'sales', 'meeting notes', 'team'],
  marketing: ['marketing', 'seo', 'ads', 'advertising', 'social media', 'campaign', 'conversion', 'brand'],
  voice: ['voice', 'speech', 'text to speech', 'dubbing', 'transcription', 'narration', 'voiceover'],
  'photo-editing': ['background', 'remove background', 'photo editing', 'retouch', 'upscale', 'product photo', 'enhance photo'],
  translation: ['translate', 'translation', 'localization', 'multilingual', 'language'],
  'resume-career': ['resume', 'cv', 'job', 'career', 'interview', 'linkedin', 'cover letter'],
  productivity: ['productivity', 'automation', 'notes', 'schedule', 'calendar', 'tasks', 'focus', 'organize'],
}

const VIDEO_SUBTYPE_HINTS = [
  'youtube', 'social', 'instagram', 'tiktok', 'shorts', 'reel', 'marketing', 'ad',
  'avatar', 'presenter', 'cinematic', 'film', 'education', 'explainer', 'training',
]

const PLATFORM_HINTS: { platform: Platform; words: string[] }[] = [
  { platform: 'ios', words: ['iphone', 'ios', 'ipad'] },
  { platform: 'android', words: ['android', 'play store'] },
  { platform: 'windows', words: ['windows', 'pc'] },
  { platform: 'mac', words: ['mac', 'macbook'] },
  { platform: 'api', words: ['api', 'developer api'] },
  { platform: 'browser', words: ['extension', 'browser'] },
]

function detectIntent(query: string): Intent {
  const q = query.toLowerCase()
  const scores = new Map<string, number>()
  for (const [slug, words] of Object.entries(CATEGORY_KEYWORDS)) {
    let weight = 0
    for (const w of words) {
      if (w.includes(' ')) {
        if (q.includes(w)) weight += 2
      } else if (new RegExp(`\\b${w}(s|ing|er)?\\b`, 'i').test(q)) {
        weight += 1
      }
    }
    if (weight > 0) scores.set(slug, weight)
  }
  const categories = [...scores.entries()]
    .map(([slug, weight]) => ({ slug, weight }))
    .sort((a, b) => b.weight - a.weight)

  const freeIntent = /\b(free|free of cost|no budget|cheapest|cheap|budget|low cost|affordable)\b/i.test(q)
  const subtypeHit = VIDEO_SUBTYPE_HINTS.some((w) => q.includes(w))
  let platform: Platform | undefined
  for (const p of PLATFORM_HINTS) {
    if (p.words.some((w) => q.includes(w))) {
      platform = p.platform
      break
    }
  }
  return { categories, freeIntent, platform, subtypeHit }
}

function findToolByName(tools: Tool[], phrase: string): Tool | undefined {
  const p = phrase.toLowerCase().replace(/\b(the|ai|tool|app)\b/g, '').trim()
  return (
    tools.find((t) => t.name.toLowerCase() === p) ??
    tools.find((t) => t.name.toLowerCase().includes(p) && p.length >= 3) ??
    tools.find((t) => t.slug === p.replace(/\s+/g, '-'))
  )
}

function rank(
  tools: Tool[],
  query: string,
  intent: Intent,
  categories: Category[],
  premium: boolean,
): { tool: Tool; score: number }[] {
  const names: Record<string, string> = {}
  for (const c of categories) names[c.slug] = c.name

  const eligible = tools.filter((t) => premium || !t.premiumOnly)
  const scored = eligible
    .map((tool) => {
      let s = scoreTool(tool, query, names)
      for (const cat of intent.categories) {
        if (tool.categories.includes(cat.slug)) s += 3.5 * cat.weight
      }
      if (intent.freeIntent && tool.freePlan) s += 3
      if (intent.platform && tool.platforms.includes(intent.platform)) s += 2
      return { tool, score: s }
    })
    .filter((x) => x.score > 3)

  scored.sort((a, b) => b.score - a.score)
  return scored
}

function buildPicks(
  matches: { tool: Tool; score: number }[],
  intent: Intent,
  categories: Category[],
  premium: boolean,
): ChatToolRec[] {
  if (matches.length === 0) return []
  const picked = new Set<string>()
  const picks: ChatToolRec[] = []
  const catName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug

  const best = matches[0]
  picked.add(best.tool.slug)
  const bestCats = best.tool.categories.map(catName).slice(0, 2).join(' + ')
  picks.push({
    slug: best.tool.slug,
    label: 'Best match',
    reason: `Top fit for ${bestCats} — ${best.tool.tagline}`,
  })

  const alternative = matches.find((m) => !picked.has(m.tool.slug) && m.tool.rating >= 4)
  if (alternative) {
    picked.add(alternative.tool.slug)
    picks.push({
      slug: alternative.tool.slug,
      label: 'Alternative',
      reason: `Strong alternative (${alternative.tool.rating.toFixed(1)} demo score) — ${alternative.tool.tagline}`,
    })
  }

  const budgetPool = matches
    .filter((m) => !picked.has(m.tool.slug))
    .sort((a, b) => {
      const af = a.tool.freePlan ? 0 : 1
      const bf = b.tool.freePlan ? 0 : 1
      if (af !== bf) return af - bf
      return b.score - a.score
    })
  let budget = budgetPool[0]
  if (!budget) {
    // Ensure a budget option exists even with few matches by looking at the broader eligible set.
    const fallback = matches.find((m) => m.tool.slug !== best.tool.slug)
    if (fallback && !picked.has(fallback.tool.slug)) budget = fallback
  }
  if (budget) {
    picked.add(budget.tool.slug)
    picks.push({
      slug: budget.tool.slug,
      label: 'Budget pick',
      reason: budget.tool.freePlan
        ? `Free plan available — the lowest-cost way to start with ${catName(budget.tool.categories[0])}.`
        : `${budget.tool.priceFrom} entry price is the lowest among close matches.`,
    })
  }
  return picks
}

export function getAssistantReply(
  query: string,
  tools: Tool[],
  categories: Category[],
  premium: boolean,
): AssistantReply {
  const q = query.trim()
  const ql = q.toLowerCase()

  if (!q) {
    return {
      text: 'Tell me what you want to accomplish and I’ll pull matching tools from the Stack database.',
      options: ['Best AI for coding', 'Free AI for students', 'AI for YouTube videos', 'AI for presentations'],
    }
  }

  if (/^(hi|hello|hey|yo|good (morning|afternoon|evening))\b/.test(ql)) {
    return {
      text: 'Hi — I’m Stack Assistant. Describe your goal in plain language and I’ll recommend tools from our directory (never invented ones). For example: “I need a free AI for presentations.”',
      options: ['Best AI for coding', 'AI for YouTube videos', 'Free AI for students', 'AI to remove backgrounds'],
    }
  }

  const compareMatch = ql.match(/compare\s+(.+?)\s+(?:with|and|vs\.?|versus)\s+(.+?)[?.!]*$/)
  if (compareMatch) {
    const a = findToolByName(tools, compareMatch[1])
    const b = findToolByName(tools, compareMatch[2])
    if (a && b) {
      return {
        text: `I can line up ${a.name} and ${b.name} side by side — pricing, features, pros and cons. Open the comparison to see the full breakdown, or add a third tool.`,
        compareSlugs: [a.slug, b.slug],
      }
    }
    return {
      text: 'I couldn’t match both tool names in the database. Try their exact names, for example: “Compare ChatGPT and Claude”.',
      options: ['Compare ChatGPT and Claude', 'Compare Cursor and GitHub Copilot'],
    }
  }

  const intent = detectIntent(q)
  const dominant = intent.categories[0]?.slug

  if (dominant === 'video' && !intent.subtypeHit && q.split(/\s+/).length <= 6) {
    return {
      text: 'What kind of videos are you creating? Pick one and I’ll narrow the stack.',
      options: ['YouTube', 'Social media', 'Marketing', 'AI avatars', 'Cinematic', 'Educational'],
    }
  }

  const matches = rank(tools, q, intent, categories, premium)

  if (matches.length === 0) {
    return {
      text: `I couldn’t find a strong match in the Stack database for “${q}” yet. Try describing the task a little differently — or start from a category.`,
      options: ['AI coding tools', 'AI video tools', 'AI writing tools', 'AI design tools'],
    }
  }

  const picks = buildPicks(matches, intent, categories, premium)
  const hiddenPremium = !premium && tools.some((t) => t.premiumOnly && matches.some((m) => m.tool.id !== t.id))

  const intro = intent.freeIntent
    ? `I prioritised tools with a usable free plan and ranked them by fit and rating.`
    : `I ranked these by how closely they fit your request, their categories and their ratings.`

  const count = matches.length
  const note = hiddenPremium
    ? ' Some premium-only tools are hidden on the Free plan.'
    : ''

  return {
    text: `Found ${count} matching ${count === 1 ? 'tool' : 'tools'} in the Stack database. ${intro}${note}`,
    recs: picks,
  }
}
