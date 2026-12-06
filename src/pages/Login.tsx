import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import type { FormEvent } from 'react'
import { ArrowRight, LogIn } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { DEMO_ACCOUNTS } from '@/services/authService'
import { AuthShell } from '@/components/layout/AuthShell'
import { Button } from '@/components/ui/Button'

export function Login() {
  const { login, isAuthenticated } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const rawNext = params.get('next')
  const next = rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useSeo({ title: 'Log in', description: 'Sign in to Stack by AI.', path: '/login' })

  if (isAuthenticated) return <Navigate to={next} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      toast({ title: `Welcome back, ${user.name.split(' ')[0]}`, tone: 'success' })
      navigate(next, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to sync your saved tools, comparisons and assistant history."
      footer={
        <>
          New to Stack by AI?{' '}
          <Link to={`/signup${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} className="link font-medium">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label htmlFor="login-email" className="label">Email</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label htmlFor="login-password" className="label">Password</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            autoComplete="current-password"
            required
          />
        </div>
        {error && (
          <p role="alert" className="rounded-lg border border-danger/25 bg-danger/[0.06] px-3 py-2 text-[12px] text-danger">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" loading={loading}>
          {!loading && <LogIn size={15} />} Sign in
        </Button>
      </form>

      <div className="mt-5 rounded-xl border border-line bg-ink/[0.015] p-3">
        <p className="text-[10.5px] font-semibold tracking-[0.12em] text-faint uppercase">Demo accounts</p>
        <div className="mt-2 space-y-1">
          {DEMO_ACCOUNTS.map((a) => (
            <button
              key={a.email}
              type="button"
              onClick={() => {
                setEmail(a.email)
                setPassword(a.password)
                setError('')
              }}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[11.5px] transition-colors hover:bg-ink/[0.03]"
            >
              <span className="font-medium text-ink">{a.label}</span>
              <span className="truncate text-faint">{a.email}</span>
              <span className="inline-flex items-center gap-1 text-accent-soft">
                Use <ArrowRight size={10} />
              </span>
            </button>
          ))}
        </div>
        <p className="mt-2 px-2 text-[10px] text-faint">
          Demo credentials are prefilled locally — never use real passwords in this preview.
        </p>
      </div>
    </AuthShell>
  )
}
