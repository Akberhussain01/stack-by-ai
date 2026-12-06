import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import type { FormEvent } from 'react'
import { UserPlus } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { AuthShell } from '@/components/layout/AuthShell'
import { Button } from '@/components/ui/Button'

export function Signup() {
  const { signup, isAuthenticated } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const rawNext = params.get('next')
  const next = rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useSeo({ title: 'Create account', description: 'Create a free Stack by AI account.', path: '/signup' })

  if (isAuthenticated) return <Navigate to={next} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await signup(name, email, password)
      toast({
        title: `Welcome to Stack, ${user.name.split(' ')[0]}`,
        description: 'Your free account is ready. Save tools to build your stack.',
        tone: 'success',
      })
      navigate(next, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create your account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Free forever. Save tools, compare options and get recommendations that fit your goals."
      footer={
        <>
          Already have an account?{' '}
          <Link to={`/login${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} className="link font-medium">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label htmlFor="signup-name" className="label">Name</label>
          <input
            id="signup-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            autoComplete="name"
            required
          />
        </div>
        <div>
          <label htmlFor="signup-email" className="label">Email</label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label htmlFor="signup-password" className="label">Password</label>
          <input
            id="signup-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            autoComplete="new-password"
            minLength={8}
            required
          />
          <p className="mt-1 text-[10.5px] text-faint">At least 8 characters. Stored hashed, never in plain text.</p>
        </div>
        {error && (
          <p role="alert" className="rounded-lg border border-danger/25 bg-danger/[0.06] px-3 py-2 text-[12px] text-danger">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" loading={loading}>
          {!loading && <UserPlus size={15} />} Create free account
        </Button>
      </form>

      <p className="mt-4 text-center text-[10.5px] leading-relaxed text-faint">
        By creating an account you agree to the{' '}
        <Link to="/terms" className="link">Terms</Link> and{' '}
        <Link to="/privacy" className="link">Privacy Policy</Link>.
      </p>
    </AuthShell>
  )
}
