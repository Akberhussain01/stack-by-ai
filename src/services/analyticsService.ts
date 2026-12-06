import type { AnalyticsEvent, EventType } from '@/types'
import { read, uid, write } from './storage'

const KEY = 'sba.events'
const MAX_EVENTS = 800

export function track(
  type: EventType,
  data: { toolSlug?: string; query?: string; detail?: string } = {},
): void {
  const events = read<AnalyticsEvent[]>(KEY, [])
  events.unshift({
    id: uid('e_'),
    type,
    toolSlug: data.toolSlug,
    query: data.query,
    detail: data.detail,
    ts: new Date().toISOString(),
  })
  write(KEY, events.slice(0, MAX_EVENTS))
}

export function getEvents(): AnalyticsEvent[] {
  return read<AnalyticsEvent[]>(KEY, [])
}

export function countEvents(type: EventType): number {
  return getEvents().filter((e) => e.type === type).length
}

export function eventsByDay(days: number): { date: string; count: number }[] {
  const events = getEvents()
  const out: { date: string; count: number }[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    out.push({
      date: key,
      count: events.filter((e) => e.ts.slice(0, 10) === key).length,
    })
  }
  return out
}

export function topQueries(limit = 6): { query: string; count: number }[] {
  const map = new Map<string, number>()
  for (const e of getEvents()) {
    if (e.type !== 'search' || !e.query) continue
    const q = e.query.trim().toLowerCase()
    if (!q) continue
    map.set(q, (map.get(q) ?? 0) + 1)
  }
  return [...map.entries()]
    .map(([query, count]) => ({ query, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export function topTools(limit = 6): { slug: string; count: number }[] {
  const map = new Map<string, number>()
  for (const e of getEvents()) {
    if (!['tool_click', 'tool_view', 'affiliate_click', 'sponsored_click'].includes(e.type)) continue
    if (!e.toolSlug) continue
    map.set(e.toolSlug, (map.get(e.toolSlug) ?? 0) + 1)
  }
  return [...map.entries()]
    .map(([slug, count]) => ({ slug, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}
