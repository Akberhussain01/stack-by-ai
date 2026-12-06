import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { Category } from '@/types'
import { cn } from '@/utils/cn'

export function CategoryCard({
  category,
  count,
  className,
}: {
  category: Category
  count: number
  className?: string
}) {
  const [c0, c1] = category.colors
  return (
    <Link
      to={`/category/${category.slug}`}
      className={cn('card card-lift group relative flex flex-col overflow-hidden p-5', className)}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(280px 140px at 110% -10%, ${c0}22, transparent 70%), radial-gradient(220px 120px at -10% 110%, ${c1}18, transparent 70%)`,
        }}
      />
      <div className="relative flex items-start justify-between">
        <span
          className="flex h-11 w-11 items-center justify-center rounded-xl text-[20px]"
          style={{
            background: `linear-gradient(145deg, ${c0}24, ${c1}1c)`,
            border: `1px solid ${c0}3d`,
          }}
          aria-hidden="true"
        >
          {category.emoji}
        </span>
        <ArrowUpRight
          size={16}
          className="text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
        />
      </div>
      <h3 className="relative mt-3.5 text-[15px] font-semibold text-ink">{category.name}</h3>
      <p className="relative mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
        {category.blurb}
      </p>
      <p className="relative mt-auto pt-3 text-[11px] font-medium text-faint">
        {count} {count === 1 ? 'tool' : 'tools'}
      </p>
    </Link>
  )
}
