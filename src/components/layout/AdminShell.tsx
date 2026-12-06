import { NavLink, Outlet, Link } from 'react-router-dom'
import {
  BarChart3,
  BookMarked,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Users,
  Wrench,
  ArrowUpRight,
} from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/utils/cn'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/tools', label: 'AI Tools', icon: Wrench },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/collections', label: 'Collections', icon: BookMarked },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export function AdminShell() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden border-r border-line bg-panel/55 backdrop-blur-2xl lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex h-16 items-center border-b border-line px-5">
          <BrandLogo />
        </div>
        <div className="px-5 pt-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet/25 bg-violet/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-violet uppercase">
            Admin console
          </span>
        </div>
        <nav className="mt-3 flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Admin">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-ink/[0.07] text-ink'
                    : 'text-muted hover:bg-ink/[0.04] hover:text-ink',
                )
              }
            >
              <item.icon size={16} /> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-line p-3">
          <div className="mb-1.5 px-1">
            <ThemeToggle withLabel className="theme-toggle--block" />
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] text-muted hover:bg-ink/[0.04] hover:text-ink"
          >
            <ArrowUpRight size={15} /> View site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[13px] text-muted hover:bg-ink/[0.04] hover:text-ink"
          >
            <LogOut size={15} /> Sign out
          </button>
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-line px-3 py-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#3d7eff] to-[#8b5cf6] text-[11px] font-semibold text-white">
              {user?.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-ink">{user?.name}</p>
              <p className="truncate text-[10px] text-faint">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-xl lg:hidden">
          <div className="flex h-14 items-center justify-between gap-3 px-4">
            <BrandLogo />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link to="/" className="text-xs text-muted">View site</Link>
            </div>
          </div>
          <nav className="scroll-x flex gap-1 px-3 pb-2" aria-label="Admin mobile">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium',
                    isActive ? 'bg-ink/[0.08] text-ink' : 'text-muted',
                  )
                }
              >
                <item.icon size={13} /> {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
