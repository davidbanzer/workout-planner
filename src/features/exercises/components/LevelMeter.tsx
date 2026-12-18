import { cn } from '@/lib/utils'
import { LEVELS, type Level } from '../domain/types'
import { levelLabel } from '../labels'

const HEIGHTS = ['h-1.5', 'h-2.5', 'h-3.5']

/** Tres barras crecientes: cuántas se encienden indica la dificultad */
export function LevelMeter({ level, className }: { level: Level; className?: string }) {
  const n = LEVELS.indexOf(level) + 1
  return (
    <span
      role="img"
      aria-label={`Nivel ${levelLabel[level].toLowerCase()}`}
      className={cn('inline-flex items-end gap-0.5', className)}
    >
      {HEIGHTS.map((h, i) => (
        <span key={h} className={cn('w-1 rounded-full', h, i < n ? 'bg-primary' : 'bg-border')} />
      ))}
    </span>
  )
}
