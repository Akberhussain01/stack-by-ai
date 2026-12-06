import { useEffect } from 'react'

interface SeoInput {
  title: string
  description?: string
  path?: string
  type?: 'website' | 'article' | 'profile'
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function useSeo({ title, description, path, type = 'website' }: SeoInput): void {
  useEffect(() => {
    const fullTitle = title.includes('Stack by AI') ? title : `${title} · Stack by AI`
    const desc = description ?? 'Discover, search and compare the best AI tools across every major category.'
    document.title = fullTitle
    setMeta('name', 'description', desc)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:type', type)
    const origin = window.location.origin
    setMeta('property', 'og:url', `${origin}${path ?? window.location.pathname}`)
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', desc)

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `${origin}${path ?? window.location.pathname}`
  }, [title, description, path, type])
}
