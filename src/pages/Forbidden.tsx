import { ShieldX } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useSeo } from '@/hooks/useSeo'

export function Forbidden() {
  useSeo({
    title: '403 · Unauthorized',
    description: 'You do not have permission to access this page.',
  })
  return (
    <div className="wrap flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-danger/25 bg-danger/10 text-danger">
        <ShieldX size={26} />
      </span>
      <p className="text-[11px] font-semibold tracking-[0.2em] text-faint uppercase">403</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">Unauthorized</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        Your account doesn’t have staff permissions for this area. If you believe this is a
        mistake, contact the platform administrator.
      </p>
      <div className="mt-6 flex gap-2">
        <Button to="/" variant="primary">Back to home</Button>
        <Button to="/account" variant="secondary">My account</Button>
      </div>
    </div>
  )
}
