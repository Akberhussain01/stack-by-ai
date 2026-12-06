import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Pricing, Platform, Tool } from '@/types'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { uid } from '@/services/storage'
import { track } from '@/services/analyticsService'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'
import { cn } from '@/utils/cn'

const PLATFORM_OPTIONS: { value: Platform; label: string }[] = [
  { value: 'web', label: 'Web' },
  { value: 'ios', label: 'iOS' },
  { value: 'android', label: 'Android' },
  { value: 'windows', label: 'Windows' },
  { value: 'mac', label: 'macOS' },
  { value: 'api', label: 'API' },
]

const splitList = (s: string) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

interface FormState {
  name: string
  slug: string
  tagline: string
  description: string
  category: string
  officialUrl: string
  pricing: Pricing
  priceFrom: string
  affiliateUrl: string
  tags: string
  features: string
  pros: string
  cons: string
  useCases: string
  platforms: Platform[]
  trending: boolean
  featured: boolean
  sponsored: boolean
  premiumOnly: boolean
  editorsChoice: boolean
}

function initial(tool: Tool | null, defaultCategory: string): FormState {
  return {
    name: tool?.name ?? '',
    slug: tool?.slug ?? '',
    tagline: tool?.tagline ?? '',
    description: tool?.description ?? '',
    category: tool?.categories[0] ?? defaultCategory,
    officialUrl: tool?.officialUrl ?? '',
    pricing: tool?.pricing ?? 'freemium',
    priceFrom: tool?.priceFrom ?? '',
    affiliateUrl: tool?.affiliateUrl ?? '',
    tags: tool?.tags.join(', ') ?? '',
    features: tool?.features.join(', ') ?? '',
    pros: tool?.pros.join(', ') ?? '',
    cons: tool?.cons.join(', ') ?? '',
    useCases: tool?.useCases.join(', ') ?? '',
    platforms: tool?.platforms ?? ['web'],
    trending: tool?.trending ?? false,
    featured: tool?.featured ?? false,
    sponsored: tool?.sponsored ?? false,
    premiumOnly: tool?.premiumOnly ?? false,
    editorsChoice: tool?.editorsChoice ?? false,
  }
}

export function ToolFormModal({
  open,
  onClose,
  tool,
}: {
  open: boolean
  onClose: () => void
  tool: Tool | null
}) {
  const { categories, addTool, updateTool } = useData()
  const { toast } = useToast()
  const [form, setForm] = useState<FormState>(() => initial(tool, categories[0]?.slug ?? ''))
  const [slugTouched, setSlugTouched] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setForm(initial(tool, categories[0]?.slug ?? ''))
      setSlugTouched(Boolean(tool))
      setError('')
    }
  }, [open, tool?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const onName = (value: string) => {
    setForm((f) => ({
      ...f,
      name: value,
      slug: slugTouched ? f.slug : slugify(value),
    }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim() || !form.slug.trim() || !form.tagline.trim() || !form.description.trim()) {
      setError('Name, slug, tagline and description are required.')
      return
    }
    if (!/^https?:\/\//i.test(form.officialUrl.trim())) {
      setError('Official URL must start with http:// or https://')
      return
    }
    if (!form.category) {
      setError('Choose a primary category.')
      return
    }
    const payload: Tool = {
      id: tool?.id ?? uid('tool_'),
      name: form.name.trim(),
      slug: slugify(form.slug),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      categories: [form.category],
      tags: splitList(form.tags),
      officialUrl: form.officialUrl.trim(),
      affiliateUrl: form.affiliateUrl.trim() || null,
      affiliateEnabled: Boolean(form.affiliateUrl.trim()),
      pricing: form.pricing,
      priceFrom: form.priceFrom.trim() || (form.pricing === 'free' ? '$0' : 'Varies'),
      freePlan: form.pricing !== 'paid',
      rating: tool?.rating ?? 0,
      reviewCount: tool?.reviewCount ?? 0,
      features: splitList(form.features),
      pros: splitList(form.pros),
      cons: splitList(form.cons),
      useCases: splitList(form.useCases),
      platforms: form.platforms.length ? form.platforms : ['web'],
      trending: form.trending,
      featured: form.featured,
      sponsored: form.sponsored,
      premiumOnly: form.premiumOnly,
      editorsChoice: form.editorsChoice,
      createdAt: tool?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    try {
      if (tool) {
        updateTool(tool.id, payload)
        track('admin_action', { toolSlug: payload.slug, detail: `Edited tool ${payload.name}` })
        toast({ title: 'Tool updated', description: payload.name, tone: 'success' })
      } else {
        addTool(payload)
        track('admin_action', { toolSlug: payload.slug, detail: `Added tool ${payload.name}` })
        toast({ title: 'Tool created', description: payload.name, tone: 'success' })
      }
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this tool.')
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={tool ? `Edit ${tool.name}` : 'Add an AI tool'}
      description="Only publish information you can verify. Affiliate URLs must be officially approved."
      size="lg"
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="tool-name" className="label">Name</label>
            <input id="tool-name" value={form.name} onChange={(e) => onName(e.target.value)} className="input" required />
          </div>
          <div>
            <label htmlFor="tool-slug" className="label">Slug</label>
            <input
              id="tool-slug"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true)
                set('slug', e.target.value)
              }}
              className="input"
              placeholder="tool-name"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="tool-tagline" className="label">Tagline</label>
          <input
            id="tool-tagline"
            value={form.tagline}
            onChange={(e) => set('tagline', e.target.value)}
            className="input"
            maxLength={120}
            required
          />
        </div>

        <div>
          <label htmlFor="tool-description" className="label">Description</label>
          <textarea
            id="tool-description"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            rows={3}
            className="textarea"
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="tool-category" className="label">Primary category</label>
            <select id="tool-category" value={form.category} onChange={(e) => set('category', e.target.value)} className="select">
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tool-url" className="label">Official URL</label>
            <input
              id="tool-url"
              value={form.officialUrl}
              onChange={(e) => set('officialUrl', e.target.value)}
              className="input"
              placeholder="https://"
              required
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="tool-pricing" className="label">Pricing</label>
            <select
              id="tool-pricing"
              value={form.pricing}
              onChange={(e) => set('pricing', e.target.value as Pricing)}
              className="select"
            >
              <option value="free">Free</option>
              <option value="freemium">Freemium</option>
              <option value="paid">Paid</option>
            </select>
          </div>
          <div>
            <label htmlFor="tool-price-from" className="label">Price from</label>
            <input
              id="tool-price-from"
              value={form.priceFrom}
              onChange={(e) => set('priceFrom', e.target.value)}
              className="input"
              placeholder="e.g. $20/mo"
            />
          </div>
          <div>
            <label htmlFor="tool-affiliate" className="label">Affiliate URL (optional)</label>
            <input
              id="tool-affiliate"
              value={form.affiliateUrl}
              onChange={(e) => set('affiliateUrl', e.target.value)}
              className="input"
              placeholder="Only if officially approved"
            />
          </div>
        </div>

        <div>
          <span className="label">Platforms</span>
          <div className="flex flex-wrap gap-3">
            {PLATFORM_OPTIONS.map((p) => {
              const active = form.platforms.includes(p.value)
              return (
                <label key={p.value} className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-muted">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() =>
                      set(
                        'platforms',
                        active ? form.platforms.filter((x) => x !== p.value) : [...form.platforms, p.value],
                      )
                    }
                    className="accent-[#3d7eff]"
                  />
                  {p.label}
                </label>
              )
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="tool-tags" className="label">Tags (comma separated)</label>
            <input id="tool-tags" value={form.tags} onChange={(e) => set('tags', e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="tool-usecases" className="label">Use cases (comma separated)</label>
            <input id="tool-usecases" value={form.useCases} onChange={(e) => set('useCases', e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="tool-features" className="label">Features (comma separated)</label>
            <input id="tool-features" value={form.features} onChange={(e) => set('features', e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="tool-pros" className="label">Pros (comma separated)</label>
            <input id="tool-pros" value={form.pros} onChange={(e) => set('pros', e.target.value)} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="tool-cons" className="label">Cons (comma separated)</label>
            <input id="tool-cons" value={form.cons} onChange={(e) => set('cons', e.target.value)} className="input" />
          </div>
        </div>

        <div>
          <span className="label">Placement flags</span>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                ['trending', 'Trending'],
                ['featured', 'Featured'],
                ['sponsored', 'Sponsored (label required)'],
                ['premiumOnly', 'Premium-only'],
                ['editorsChoice', 'Editor’s choice'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2 text-[12px] text-muted">
                {label}
                <Toggle checked={form[key]} onChange={(v) => set(key, v)} label={label} />
              </label>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-danger/25 bg-danger/[0.06] px-3 py-2 text-[12px] text-danger">
            {error}
          </p>
        )}

        <div className={cn('flex justify-end gap-2 border-t border-line pt-4')}>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit">{tool ? 'Save changes' : 'Create tool'}</Button>
        </div>
      </form>
    </Modal>
  )
}
