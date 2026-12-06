import { useMemo, useState } from 'react'
import { RefreshCw, Search, ShieldBan, ShieldCheck, UserCog } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { listUsers } from '@/services/authService'
import { adminUpdateUser } from '@/services/authService'
import { track } from '@/services/analyticsService'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/utils/format'
import { cn } from '@/utils/cn'

export function AdminUsers() {
  const { user: self, refresh } = useAuth()
  const { toast } = useToast()
  const [tick, setTick] = useState(0)
  const [q, setQ] = useState('')
  const [plan, setPlan] = useState<'all' | 'free' | 'premium'>('all')

  useSeo({ title: 'Admin · Users', description: 'Manage user roles and status.', path: '/admin/users' })

  const users = useMemo(() => {
    void tick
    const needle = q.trim().toLowerCase()
    return listUsers().filter((u) => {
      if (plan !== 'all' && u.plan !== plan) return false
      if (!needle) return true
      return u.name.toLowerCase().includes(needle) || u.email.toLowerCase().includes(needle)
    })
  }, [tick, q, plan])

  const act = (userId: string, patch: Parameters<typeof adminUpdateUser>[1], message: string) => {
    if (userId === self?.id && (patch.role === 'user' || patch.status === 'suspended')) {
      toast({
        title: 'Action blocked',
        description: 'You can’t demote or suspend your own admin account in this demo.',
        tone: 'warning',
      })
      return
    }
    const target = listUsers().find((u) => u.id === userId)
    adminUpdateUser(userId, patch)
    track('admin_action', { detail: `${message} (${target?.email ?? userId})` })
    toast({ title: message, tone: 'success' })
    if (userId === self?.id) refresh()
    setTick((t) => t + 1)
  }

  return (
    <div>
      <AdminHeader
        title="Users"
        description="Role and subscription changes are demo actions stored locally. Production must enforce these server-side with audit logging."
        actions={<Button size="sm" variant="secondary" onClick={() => setTick((t) => t + 1)}><RefreshCw size={13} /> Refresh</Button>}
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <label htmlFor="user-search" className="sr-only">Search users</label>
          <input
            id="user-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or email…"
            className="input !h-9 !pl-9 !text-[13px]"
          />
        </div>
        <select value={plan} onChange={(e) => setPlan(e.target.value as typeof plan)} aria-label="Filter by plan" className="select !h-9 w-auto min-w-[130px] !text-[13px]">
          <option value="all">All plans</option>
          <option value="free">Free</option>
          <option value="premium">Premium</option>
        </select>
        <span className="text-[11px] text-faint sm:ml-auto">{users.length} accounts</span>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-line bg-ink/[0.02] text-[10px] uppercase tracking-[0.1em] text-faint">
                <th className="px-4 py-2.5 font-semibold">User</th>
                <th className="px-3 py-2.5 font-semibold">Role</th>
                <th className="px-3 py-2.5 font-semibold">Plan</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Joined</th>
                <th className="px-3 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u.id === self?.id
                return (
                  <tr key={u.id} className="border-b border-line last:border-0 hover:bg-ink/[0.015]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#3d7eff] to-[#8b5cf6] text-[10px] font-semibold text-white">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink">
                            {u.name} {isSelf && <span className="ml-1 text-[10px] text-faint">(you)</span>}
                          </p>
                          <p className="truncate text-[10.5px] text-faint">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={cn('badge', u.role === 'admin' ? 'badge-premium' : 'badge-neutral')}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={cn('badge', u.plan === 'premium' ? 'badge-premium' : 'badge-free')}>{u.plan}</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={cn('badge', u.status === 'active' ? 'badge-free' : 'badge-sponsored')}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[11px] text-faint">{formatDate(u.createdAt)}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => act(u.id, { role: u.role === 'admin' ? 'user' : 'admin' }, u.role === 'admin' ? 'Admin access removed' : 'Admin access granted')}
                          className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-[10.5px] text-muted hover:border-line-strong hover:text-ink"
                        >
                          <UserCog size={11} /> {u.role === 'admin' ? 'Make user' : 'Make admin'}
                        </button>
                        <button
                          type="button"
                          onClick={() => act(u.id, { plan: u.plan === 'premium' ? 'free' : 'premium' }, u.plan === 'premium' ? 'Plan set to Free' : 'Plan set to Premium')}
                          className="rounded-lg border border-line px-2 py-1 text-[10.5px] text-muted hover:border-line-strong hover:text-ink"
                        >
                          {u.plan === 'premium' ? 'Set free' : 'Set premium'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            act(
                              u.id,
                              { status: u.status === 'active' ? 'suspended' : 'active' },
                              u.status === 'active' ? 'Account suspended' : 'Account restored',
                            )
                          }
                          className={cn(
                            'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10.5px]',
                            u.status === 'active'
                              ? 'border-line text-faint hover:border-danger/40 hover:text-danger'
                              : 'border-success/30 text-success hover:border-success/50',
                          )}
                        >
                          {u.status === 'active' ? <ShieldBan size={11} /> : <ShieldCheck size={11} />}
                          {u.status === 'active' ? 'Suspend' : 'Restore'}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-3 text-[10.5px] leading-relaxed text-faint">
        Never rely on hidden buttons for security. These actions must be re-authorized on the server
        in production, with least-privilege checks and an audit trail.
      </p>
    </div>
  )
}
