import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import type { Collection } from '@/types'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { track } from '@/services/analyticsService'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Toggle } from '@/components/ui/Toggle'

interface Draft {
  title: string
  slug: string
  description: string
  toolSlugs: string[]
  premiumOnly: boolean
  c0: string
  c1: string
}

const EMPTY: Draft = {
  title: '',
  slug: '',
  description: '',
  toolSlugs: [],
  premiumOnly: false,
  c0: '#3d7eff',
  c1: '#8b5cf6',
}

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export function AdminCollections() {
  const { collections, tools, addCollection, updateCollection, deleteCollection } = useData()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Collection | null>(null)
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [deleting, setDeleting] = useState<Collection | null>(null)
  const [toolSearch, setToolSearch] = useState('')
  const [error, setError] = useState('')

  useSeo({ title: 'Admin · Collections', description: 'Curate AI collections.', path: '/admin/collections' })

  const toolOptions = useMemo(() => {
    const needle = toolSearch.trim().toLowerCase()
    return [...tools]
      .sort((a, b) => a.name.localeCompare(b.name))
      .filter((t) => !needle || t.name.toLowerCase().includes(needle))
  }, [tools, toolSearch])

  const openCreate = () => {
    setEditing(null)
    setDraft(EMPTY)
    setToolSearch('')
    setError('')
    setOpen(true)
  }

  const openEdit = (c: Collection) => {
    setEditing(c)
    setDraft({
      title: c.title,
      slug: c.slug,
      description: c.description,
      toolSlugs: c.toolSlugs,
      premiumOnly: c.premiumOnly,
      c0: c.colors[0],
      c1: c.colors[1],
    })
    setToolSearch('')
    setError('')
    setOpen(true)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!draft.title.trim() || !draft.slug.trim() || !draft.description.trim()) {
      setError('Title, slug and description are required.')
      return
    }
    const payload: Collection = {
      title: draft.title.trim(),
      slug: slugify(draft.slug),
      description: draft.description.trim(),
      toolSlugs: draft.toolSlugs,
      premiumOnly: draft.premiumOnly,
      colors: [draft.c0, draft.c1],
    }
    try {
      if (editing) {
        updateCollection(editing.slug, payload)
        track('admin_action', { detail: `Edited collection ${payload.title}` })
        toast({ title: 'Collection updated', tone: 'success' })
      } else {
        addCollection(payload)
        track('admin_action', { detail: `Added collection ${payload.title}` })
        toast({ title: 'Collection created', tone: 'success' })
      }
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this collection.')
    }
  }

  const confirmDelete = () => {
    if (!deleting) return
    deleteCollection(deleting.slug)
    track('admin_action', { detail: `Deleted collection ${deleting.title}` })
    toast({ title: 'Collection deleted', tone: 'default' })
    setDeleting(null)
  }

  return (
    <div>
      <AdminHeader
        title="Collections"
        description="Curated stacks for a role or goal. Premium-only collections are gated for free users."
        actions={<Button size="sm" onClick={openCreate}><Plus size={14} /> Add collection</Button>}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {collections.map((c) => (
          <div key={c.slug} className="card p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line" style={{ background: `linear-gradient(145deg, ${c.colors[0]}26, ${c.colors[1]}1a)` }}>
                <span className="text-[11px] font-semibold text-ink">{c.toolSlugs.length}</span>
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{c.title}</p>
                <p className="text-[10.5px] text-faint">/{c.slug}</p>
              </div>
              {c.premiumOnly && <span className="badge badge-premium ml-auto">Premium</span>}
            </div>
            <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-muted">{c.description}</p>
            <div className="mt-3 flex justify-end gap-1.5 border-t border-line pt-3">
              <button
                type="button"
                onClick={() => openEdit(c)}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-[11px] text-muted hover:border-line-strong hover:text-ink"
              >
                <Pencil size={11} /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleting(c)}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-[11px] text-faint hover:border-danger/40 hover:text-danger"
              >
                <Trash2 size={11} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? `Edit ${editing.title}` : 'Add collection'} size="lg">
        <form onSubmit={submit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="col-title" className="label">Title</label>
              <input
                id="col-title"
                value={draft.title}
                onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value, slug: editing ? d.slug : slugify(e.target.value) }))}
                className="input"
                required
              />
            </div>
            <div>
              <label htmlFor="col-slug" className="label">Slug</label>
              <input id="col-slug" value={draft.slug} onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))} className="input" required />
            </div>
          </div>
          <div>
            <label htmlFor="col-desc" className="label">Description</label>
            <textarea
              id="col-desc"
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              rows={2}
              className="textarea"
              required
            />
          </div>
          <div>
            <span className="label">Tools in this collection ({draft.toolSlugs.length})</span>
            <div className="relative mb-2">
              <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
              <input
                value={toolSearch}
                onChange={(e) => setToolSearch(e.target.value)}
                placeholder="Filter tools…"
                className="input !h-8 !pl-8 !text-[12px]"
              />
            </div>
            <div className="max-h-52 space-y-0.5 overflow-y-auto rounded-xl border border-line p-2">
              {toolOptions.map((t) => {
                const active = draft.toolSlugs.includes(t.slug)
                return (
                  <label key={t.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] text-muted hover:bg-ink/[0.03]">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        setDraft((d) => ({
                          ...d,
                          toolSlugs: active ? d.toolSlugs.filter((s) => s !== t.slug) : [...d.toolSlugs, t.slug],
                        }))
                      }
                      className="accent-[#3d7eff]"
                    />
                    <span className="text-ink">{t.name}</span>
                    <span className="ml-auto text-[10px] text-faint">{t.pricing}</span>
                  </label>
                )
              })}
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label htmlFor="col-c0" className="label">Accent</label>
              <input id="col-c0" type="color" value={draft.c0} onChange={(e) => setDraft((d) => ({ ...d, c0: e.target.value }))} className="h-9 w-16 cursor-pointer rounded-lg border border-line bg-transparent p-1" />
            </div>
            <div>
              <label htmlFor="col-c1" className="label">Secondary</label>
              <input id="col-c1" type="color" value={draft.c1} onChange={(e) => setDraft((d) => ({ ...d, c1: e.target.value }))} className="h-9 w-16 cursor-pointer rounded-lg border border-line bg-transparent p-1" />
            </div>
            <label className="ml-auto flex items-center gap-2 text-[12px] text-muted">
              Premium-only <Toggle checked={draft.premiumOnly} onChange={(v) => setDraft((d) => ({ ...d, premiumOnly: v }))} label="Premium-only collection" />
            </label>
          </div>
          {error && <p role="alert" className="rounded-lg border border-danger/25 bg-danger/[0.06] px-3 py-2 text-[12px] text-danger">{error}</p>}
          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save changes' : 'Create collection'}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete collection?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete}>Delete collection</Button>
          </>
        }
      >
        <p className="text-[12.5px] leading-relaxed text-muted">
          {deleting?.title} will be removed. Tools themselves are unaffected.
        </p>
      </Modal>
    </div>
  )
}
