import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageSquare, RefreshCw, Search, Star, Trash2 } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { track } from '@/services/analyticsService'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { StarRow } from '@/components/ui/Rating'
import { formatDate } from '@/utils/format'
import type { Review } from '@/types'

export function AdminReviews() {
  const { reviews, deleteReview, getTool } = useData()
  const { toast } = useToast()
  const [q, setQ] = useState('')
  const [target, setTarget] = useState<Review | null>(null)

  useSeo({ title: 'Admin · Reviews', description: 'Moderate community reviews.', path: '/admin/reviews' })

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return reviews
      .filter((r) => {
        if (!needle) return true
        const tool = getTool(r.toolSlug)
        return (
          r.userName.toLowerCase().includes(needle) ||
          r.text.toLowerCase().includes(needle) ||
          (tool?.name.toLowerCase().includes(needle) ?? false)
        )
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [reviews, q, getTool])

  const confirmDelete = () => {
    if (!target) return
    deleteReview(target.id)
    track('admin_action', { toolSlug: target.toolSlug, detail: `Removed review by ${target.userName}` })
    toast({ title: 'Review removed', tone: 'default' })
    setTarget(null)
  }

  return (
    <div>
      <AdminHeader
        title="Reviews"
        description="Community reviews are honest, user-submitted entries. Seeded aggregate ratings are demo data and are never presented as real reviews."
        actions={
          <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
            <RefreshCw size={13} /> Refresh
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <label htmlFor="review-search" className="sr-only">Search reviews</label>
          <input
            id="review-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tool, user, text…"
            className="input !h-9 !pl-9 !text-[13px]"
          />
        </div>
        <span className="text-[11px] text-faint sm:ml-auto">
          {reviews.length} community review{reviews.length === 1 ? '' : 's'} stored locally
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No community reviews yet"
          description="Reviews submitted by signed-in users in this browser will appear here for moderation."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line bg-ink/[0.02] text-[10px] uppercase tracking-[0.1em] text-faint">
                  <th className="px-4 py-2.5 font-semibold">Tool</th>
                  <th className="px-3 py-2.5 font-semibold">User</th>
                  <th className="px-3 py-2.5 font-semibold">Rating</th>
                  <th className="px-3 py-2.5 font-semibold">Review</th>
                  <th className="px-3 py-2.5 font-semibold">Date</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Moderate</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const tool = getTool(r.toolSlug)
                  return (
                    <tr key={r.id} className="border-b border-line align-top last:border-0 hover:bg-ink/[0.015]">
                      <td className="px-4 py-3">
                        <Link to={`/ai/${r.toolSlug}`} className="font-medium text-ink hover:underline">
                          {tool?.name ?? r.toolSlug}
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-muted">{r.userName}</td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center gap-1.5">
                          <Star size={11} className="fill-warn text-warn" /> {r.rating}
                          <StarRow value={r.rating} size={10} />
                        </span>
                      </td>
                      <td className="max-w-sm px-3 py-3">
                        <p className="line-clamp-2 text-[11.5px] leading-relaxed text-muted">{r.text}</p>
                      </td>
                      <td className="px-3 py-3 text-[10.5px] text-faint">{formatDate(r.createdAt)}</td>
                      <td className="px-3 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setTarget(r)}
                          className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-[10.5px] text-faint hover:border-danger/40 hover:text-danger"
                        >
                          <Trash2 size={11} /> Remove
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="Remove this review?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setTarget(null)}>Keep review</Button>
            <Button variant="danger" onClick={confirmDelete}>Remove review</Button>
          </>
        }
      >
        <p className="text-[12.5px] leading-relaxed text-muted">
          Remove reviews only for policy violations or clearly incorrect content. This action is
          logged as an admin event in the demo.
        </p>
      </Modal>
    </div>
  )
}
