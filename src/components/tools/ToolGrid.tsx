import type { ReactNode } from 'react'
import { SearchX } from 'lucide-react'
import type { Tool } from '@/types'
import { ToolCard } from './ToolCard'
import { ToolGridSkeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn } from '@/utils/cn'

export function ToolGrid({
  tools,
  loading = false,
  columns = 'default',
  skeletonCount = 6,
  emptyTitle = 'No AI tools found',
  emptyDescription = 'Try a different search or clear your filters.',
  emptyAction,
  className,
}: {
  tools: Tool[]
  loading?: boolean
  columns?: 'default' | 'wide'
  skeletonCount?: number
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
  className?: string
}) {
  if (loading) return <ToolGridSkeleton count={skeletonCount} />
  if (tools.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    )
  }
  return (
    <div
      className={cn(
        'grid gap-4',
        columns === 'default' ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 xl:grid-cols-4',
        className,
      )}
    >
      {tools.map((tool) => (
        <ToolCard key={tool.id} tool={tool} />
      ))}
    </div>
  )
}
