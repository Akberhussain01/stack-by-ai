import { useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { Category } from '@/types'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { track } from '@/services/analyticsService'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

interface Draft {
  name: string
  slug: string
  emoji: string
  blurb: string
  description: string
  c0: string
  c1: string
}

const EMPTY: Draft = {
  name: '',
  slug: '',
  emoji: '✨',
  blurb: '',
  description: '',
  c0: '#3d7eff',
  c1: '#8b5cf6',
}

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export function AdminCategories() {
  const { categories, tools, addCategory, updateCategory, deleteCategory } = useData()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [deleting, setDeleting] = useState<Category | null>(null)
  const [error, setError] = useState('')

  useSeo({ title: 'Admin · Categories', description: 'Manage AI categories.', path: '/admin/categories' })

  const openCreate = () => {
    setEditing(null)
    setDraft(EMPTY)
    setError('')
    setOpen(true)
  }

  const openEdit = (c: Category) => {
    setEditing(c)
    setDraft({
      name: c.name,
      slug: c.slug,
      emoji: c.emoji,
      blurb: c.blurb,
      description: c.description,
      c0: c.colors[0],
      c1: c.colors[1],
    })
    setError('')
    setOpen(true)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!draft.name.trim() || !draft.slug.trim() || !draft.blurb.trim()) {
      setError('Name, slug and blurb are required.')
      return
    }
    const payload: Category = {
      name: draft.name.trim(),
      slug: slugify(draft.slug),
      emoji: draft.emoji.trim() || '✨',
      blurb: draft.blurb.trim(),
      description: draft.description.trim() || draft.blurb.trim(),
      colors: [draft.c0, draft.c1],
    }
    try {
      if (editing) {
        updateCategory(editing.slug, payload)
        track('admin_action', { detail: `Edited category ${payload.name}` })
        toast({ title: 'Category updated', tone: 'success' })
      } else {
        addCategory(payload)
        track('admin_action', { detail: `Added category ${payload.name}` })
        toast({ title: 'Category created', tone: 'success' })
      }
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this category.')
    }
  }

  const confirmDelete = () => {
    if (!deleting) return
    deleteCategory(deleting.slug)
    track('admin_action', { detail: `Deleted category ${deleting.name}` })
    toast({ title: 'Category deleted', tone: 'default' })
    setDeleting(null)
  }

  return (
    <div>
      <AdminHeader
        title="Categories"
        description="Categories organize the directory and drive the category pages."
        actions={<Button size="sm" onClick={openCreate}><Plus size={14} /> Add category</Button>}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => {
          const count = tools.filter((t) => t.categories.includes(c.slug)).length
          return (
            <div key={c.slug} className="card p-4">
              <div className="flex items-start gap-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
                  style={{ background: `linear-gradient(145deg, ${c.colors[0]}26, ${c.colors[1]}1a)`, border: `1px solid ${c.colors[0]}40` }}
                  aria-hidden="true"
                >
                  {c.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink">{c.name}</p>
                  <p className="text-[10.5px] text-faint">/{c.slug} · {count} tools</p>
                  <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted">{c.blurb}</p>
                </div>
              </div>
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
          )
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? `Edit ${editing.name}` : 'Add category'}>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_90px]">
            <div>
              <label htmlFor="cat-name" className="label">Name</label>
              <input
                id="cat-name"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value, slug: editing ? d.slug : slugify(e.target.value) }))}
                className="input"
                required
              />
            </div>
            <div>
              <label htmlFor="cat-emoji" className="label">Emoji</label>
              <input
                id="cat-emoji"
                value={draft.emoji}
                onChange={(e) => setDraft((d) => ({ ...d, emoji: e.target.value }))}
                className="input text-center"
                maxLength={4}
              />
            </div>
          </div>
          <div>
            <label htmlFor="cat-slug" className="label">Slug</label>
            <input
              id="cat-slug"
              value={draft.slug}
              onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))}
              className="input"
              required
            />
          </div>
          <div>
            <label htmlFor="cat-blurb" className="label">Blurb</label>
            <input
              id="cat-blurb"
              value={draft.blurb}
              onChange={(e) => setDraft((d) => ({ ...d, blurb: e.target.value }))}
              className="input"
              required
            />
          </div>
          <div>
            <label htmlFor="cat-desc" className="label">Description</label>
            <textarea
              id="cat-desc"
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              rows={2}
              className="textarea"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cat-c0" className="label">Accent color</label>
              <input id="cat-c0" type="color" value={draft.c0} onChange={(e) => setDraft((d) => ({ ...d, c0: e.target.value }))} className="h-9 w-full cursor-pointer rounded-lg border border-line bg-transparent p-1" />
            </div>
            <div>
              <label htmlFor="cat-c1" className="label">Secondary color</label>
              <input id="cat-c1" type="color" value={draft.c1} onChange={(e) => setDraft((d) => ({ ...d, c1: e.target.value }))} className="h-9 w-full cursor-pointer rounded-lg border border-line bg-transparent p-1" />
            </div>
          </div>
          {error && <p role="alert" className="rounded-lg border border-danger/25 bg-danger/[0.06] px-3 py-2 text-[12px] text-danger">{error}</p>}
          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save changes' : 'Create category'}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete category?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete}>Delete category</Button>
          </>
        }
      >
        <p className="text-[12.5px] leading-relaxed text-muted">
          {deleting ? `${deleting.name} will be removed. Tools keep their category slug and may need reassignment.` : ''}
        </p>
      </Modal>
    </div>
  )
}
