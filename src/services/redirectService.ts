import type { Tool } from '@/types'
import { track } from './analyticsService'

export interface Destination {
  url: string
  isAffiliate: boolean
  domain: string
}

export function resolveDestination(tool: Tool): Destination {
  const useAffiliate = tool.affiliateEnabled && !!tool.affiliateUrl
  const url = useAffiliate ? (tool.affiliateUrl as string) : tool.officialUrl
  let domain = url
  try {
    domain = new URL(url).hostname.replace(/^www\./, '')
  } catch {
    /* keep raw */
  }
  return { url, isAffiliate: useAffiliate, domain }
}

export function recordVisit(tool: Tool, isAffiliate: boolean): void {
  if (isAffiliate) track('affiliate_click', { toolSlug: tool.slug })
  else if (tool.sponsored) track('sponsored_click', { toolSlug: tool.slug })
  else track('tool_click', { toolSlug: tool.slug })
}
