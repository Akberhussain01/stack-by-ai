import { Compass } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useSeo } from '@/hooks/useSeo'

export function NotFound() {
  useSeo({
    title: '404 · Page not found',
    description: 'The page you are looking for doesn’t exist or has moved.',
  })
  return (
    <div className="wrap flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-ink/[0.03] text-muted">
        <Compass size={26} />
      </span>
      <p className="text-[11px] font-semibold tracking-[0.2em] text-faint uppercase">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        The page you’re looking for doesn’t exist or has moved. Try exploring the directory instead.
      </p>
      <div className="mt-6 flex gap-2">
        <Button to="/explore">Explore AI</Button>
        <Button to="/" variant="secondary">Go home</Button>
      </div>
    </div>
  )
}
