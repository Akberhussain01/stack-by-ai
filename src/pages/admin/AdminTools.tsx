import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import type { Tool } from '@/types'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { track } from '@/services/analyticsService'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { ToolFormModal } from '@/components/admin/ToolFormModal'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { ToolLogo } from '@/components/ui/ToolLogo'
import { PricingBadge } from '@/components/ui/Badge'
import { Toggle } from '@/components/ui/Toggle'
import { EmptyState } from '@/components/ui/EmptyState'
import { Wrench } from 'lucide-react'

type FlagKey = 'trending' | 'sponsored' | 'premiumOnly' | 'featured'

export function AdminTools() {
  const { tools, categories, getCategory, updateTool, deleteTool } = useData()
  const { toast } = useToast()
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Tool | null>(null)
  const [deleting, setDeleting] = useState<Tool | null>(null)

  useSeo({ title: 'Admin · AI tools', description: 'Manage the AI tool catalog.', path: '/admin/tools' })

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return tools.filter((t) => {
      if (category !== 'all' && !t.categories.includes(category)) return false
      if (!needle) return true
      return (
        t.name.toLowerCase().includes(needle) ||
        t.slug.includes(needle) ||
        t.tags.some((tag) => tag.toLowerCase().includes(needle))
      )
    })
  }, [tools, q, category])

  const toggleFlag = (tool: Tool, key: FlagKey) => {
    updateTool(tool.id, { [key]: !tool[key] })
    track('admin_action', { toolSlug: tool.slug, detail: `Toggled ${key} on ${tool.name}` })
  }

  const confirmDelete = () => {
    if (!deleting) return
    deleteTool(deleting.id)
    track('admin_action', { toolSlug: deleting.slug, detail: `Deleted tool ${deleting.name}` })
    toast({ title: 'Tool deleted', description: deleting.name, tone: 'default' })
    setDeleting(null)
  }

  return (
    <div>
      <AdminHeader
        title="AI tools"
        description="Create, edit, feature and remove directory listings. Sponsored tools must stay labeled."
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus size={14} /> Add tool
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <label htmlFor="admin-tool-search" className="sr-only">Search tools</label>
          <input
            id="admin-tool-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, slug, tag…"
            className="input !h-9 !pl-9 !text-[13px]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="select !h-9 w-auto min-w-[150px] !text-[13px]"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <span className="text-[11px] text-faint sm:ml-auto">{filtered.length} of {tools.length} tools</span>
      </div>

      <div className="card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              compact
              icon={Wrench}
              title="No tools match"
              description="Adjust the search or category filter."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line bg-ink/[0.02] text-[10px] uppercase tracking-[0.1em] text-faint">
                  <th className="px-4 py-2.5 font-semibold">Tool</th>
                  <th className="px-3 py-2.5 font-semibold">Category</th>
                  <th className="px-3 py-2.5 font-semibold">Pricing</th>
                  <th className="px-3 py-2.5 font-semibold">Rating</th>
                  <th className="px-3 py-2.5 font-semibold">Trend</th>
                  <th className="px-3 py-2.5 font-semibold">Sponsored</th>
                  <th className="px-3 py-2.5 font-semibold">Premium</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-b border-line last:border-0 hover:bg-ink/[0.015]">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <ToolLogo name={t.name} size="sm" />
                        <div className="min-w-0">
                          <Link to={`/ai/${t.slug}`} className="block truncate font-medium text-ink hover:underline">
                            {t.name}
                          </Link>
                          <span className="block truncate text-[10.5px] text-faint">/{t.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-muted">
                      {t.categories.map((c) => getCategory(c)?.name ?? c).join(', ')}
                    </td>
                    <td className="px-3 py-2.5">
                      <PricingBadge pricing={t.pricing} />
                    </td>
                    <td className="px-3 py-2.5 text-muted">{t.rating.toFixed(1)}</td>
                    <td className="px-3 py-2.5"><Toggle checked={t.trending} onChange={() => toggleFlag(t, 'trending')} label={`Toggle trending for ${t.name}`} /></td>
                    <td className="px-3 py-2.5"><Toggle checked={t.sponsored} onChange={() => toggleFlag(t, 'sponsored')} label={`Toggle sponsored for ${t.name}`} /></td>
                    <td className="px-3 py-2.5"><Toggle checked={t.premiumOnly} onChange={() => toggleFlag(t, 'premiumOnly')} label={`Toggle premium-only for ${t.name}`} /></td>
                    <td className="px-3 py-2.5">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          aria-label={`Edit ${t.name}`}
                          onClick={() => {
                            setEditing(t)
                            setFormOpen(true)
                          }}
                          className="rounded-lg border border-line p-1.5 text-muted transition-colors hover:border-line-strong hover:text-ink"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${t.name}`}
                          onClick={() => setDeleting(t)}
                          className="rounded-lg border border-line p-1.5 text-faint transition-colors hover:border-danger/40 hover:text-danger"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ToolFormModal open={formOpen} onClose={() => setFormOpen(false)} tool={editing} />

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this tool?"
        description={deleting ? `${deleting.name} will be removed from the directory immediately.` : undefined}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete}>Delete tool</Button>
          </>
        }
      >
        <p className="text-[12.5px] leading-relaxed text-muted">
          This is a destructive admin action. Production implementations should log the actor,
          resource and timestamp, and consider soft-deletes for recovery.
        </p>
      </Modal>
    </div>
  )
}
