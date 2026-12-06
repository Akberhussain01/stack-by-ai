import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Heart, LockKeyhole, Scale } from 'lucide-react'
import type { Tool } from '@/types'
import { useAuth } from '@/contexts/AuthContext'
import { useData } from '@/contexts/DataContext'
import { useUserData } from '@/contexts/UserDataContext'
import { useToast } from '@/contexts/ToastContext'
import { Badge, PricingBadge } from '@/components/ui/Badge'
import { Rating } from '@/components/ui/Rating'
import { ToolLogo } from '@/components/ui/ToolLogo'
import { cn } from '@/utils/cn'

export function ToolCard({ tool }: { tool: Tool }) {
  const { categories } = useData()
  const { isPremium } = useAuth()
  const { isFavorite, inCompare, toggleFavorite, addToCompare, removeFromCompare } = useUserData()
  const { toast } = useToast()
  const [pulse, setPulse] = useState(false)

  const locked = tool.premiumOnly && !isPremium
  const saved = isFavorite(tool.slug)
  const compared = inCompare(tool.slug)
  const category = categories.find((c) => c.slug === tool.categories[0])
  const detailPath = `/ai/${tool.slug}`

  const handleSave = () => {
    const result = toggleFavorite(tool.slug)
    if (result === 'added') {
      setPulse(true)
      window.setTimeout(() => setPulse(false), 300)
      toast({ tone: 'success', title: 'Added to My Stack', description: `${tool.name} is saved to your stack.` })
    } else if (result === 'removed') {
      toast({ title: 'Removed from My Stack', description: `${tool.name} was removed.` })
    } else {
      toast({
        tone: 'premium',
        title: 'Favorites limit reached',
        description: 'Free accounts can save 10 tools. Upgrade to Stack Premium for unlimited favorites.',
      })
    }
  }

  const handleCompare = () => {
    if (compared) {
      removeFromCompare(tool.slug)
      toast({ title: 'Removed from comparison' })
      return
    }
    const result = addToCompare(tool.slug)
    if (result === 'added') toast({ tone: 'success', title: 'Added to comparison', description: 'Open Compare when you have 2+ tools selected.' })
    else if (result === 'limit') {
      toast({
        tone: 'premium',
        title: 'Comparison limit reached',
        description: 'Free accounts compare 2 tools at a time. Premium compares up to 4.',
      })
    }
  }

  return (
    <article className="card card-lift group relative flex h-full flex-col p-5">
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {tool.sponsored && <Badge tone="sponsored">Sponsored · demo</Badge>}
        {tool.trending && <Badge tone="trending">Trending</Badge>}
        {tool.editorsChoice && !tool.sponsored && <Badge tone="choice">Editor’s Choice</Badge>}
        {locked && <Badge tone="premium">Premium</Badge>}
      </div>

      <div className="flex items-start gap-3">
        <Link to={detailPath} aria-label={`View ${tool.name}`} className="shrink-0 rounded-xl">
          <ToolLogo name={tool.name} />
        </Link>
        <div className="min-w-0 flex-1">
          <Link to={detailPath} className="block truncate text-[15px] font-semibold text-ink hover:text-accent-soft">
            {tool.name}
          </Link>
          <p className="mt-0.5 truncate text-xs text-muted">
            {category ? `${category.emoji} ${category.name}` : 'AI tool'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${tool.name} from My Stack` : `Save ${tool.name} to My Stack`}
          className={cn(
            'rounded-lg border p-2 transition-all',
            saved
              ? 'border-rose-400/30 bg-rose-400/10 text-rose-300'
              : 'border-line text-faint hover:border-line-strong hover:text-ink',
            pulse && 'scale-110',
          )}
        >
          <Heart size={15} className={saved ? 'fill-rose-300' : ''} />
        </button>
      </div>

      <Link to={detailPath} className="mt-3 block">
        <p className="line-clamp-2 text-[13px] leading-relaxed text-muted">{tool.tagline}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tool.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </Link>

      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <div className="flex items-center gap-2">
          <Rating value={tool.rating} count={tool.reviewCount} />
        </div>
        <div className="flex items-center gap-1.5">
          <PricingBadge pricing={tool.pricing} />
          {tool.freePlan && tool.pricing !== 'free' && (
            <span className="text-[10px] font-medium text-success">Free plan</span>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 border-t border-line pt-3">
        <button
          type="button"
          onClick={handleCompare}
          aria-pressed={compared}
          className={cn(
            'btn btn-sm flex-1',
            compared ? 'btn-outline text-accent-soft' : 'btn-ghost',
          )}
        >
          {compared ? <Check size={14} /> : <Scale size={14} />}
          {compared ? 'Added' : 'Compare'}
        </button>
        <Link
          to={locked ? '/pricing' : `/go/${tool.slug}`}
          className="btn btn-secondary btn-sm flex-1"
          aria-label={locked ? `Unlock ${tool.name} with Premium` : `Visit ${tool.name}`}
        >
          {locked ? (
            <>
              <LockKeyhole size={13} /> Unlock
            </>
          ) : (
            <>
              Visit <ArrowUpRight size={14} />
            </>
          )}
        </Link>
      </div>
    </article>
  )
}
