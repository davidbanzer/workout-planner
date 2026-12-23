import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface Rest {
  endsAt: number
  total: number
  /** Qué viene después, para no tener que mirar la lista */
  next?: string
}

interface Props {
  rest: Rest
  onChange: (rest: Rest | null) => void
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function RestTimer({ rest, onChange }: Props) {
  const [now, setNow] = useState(() => Date.now())
  const left = Math.max(0, Math.ceil((rest.endsAt - now) / 1000))

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (left > 0) return
    navigator.vibrate?.([200, 100, 200])
    // iPhone no vibra desde la web: el aviso también se ve
    toast('Terminó el descanso', { description: rest.next && `Sigue: ${rest.next}` })
    onChange(null)
  }, [left, onChange, rest.next])

  return (
    <div
      role="timer"
      aria-label="Descanso"
      className="fixed right-0 bottom-[calc(var(--nav-h)+0.75rem)] left-(--rail-w) z-30 mx-auto max-w-lg animate-in px-3 duration-300 ease-out fade-in slide-in-from-bottom-8"
    >
      <div className="overflow-hidden rounded-3xl border border-primary/30 bg-card shadow-2xl shadow-black/20 dark:shadow-black/50">
        <div
          className="h-1.5 origin-left bg-primary transition-transform duration-1000 ease-linear"
          style={{ transform: `scaleX(${left / rest.total})` }}
        />
        <div className="flex items-center gap-3 p-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted-foreground">Descanso</p>
            <p
              className={cn(
                'text-4xl font-display text-primary tabular-nums min-[360px]:text-5xl',
                left <= 3 && 'animate-pulse',
              )}
              aria-live="off"
            >
              {fmt(left)}
            </p>
          </div>
          <Button
            variant="secondary"
            className="h-12 rounded-full px-4"
            onClick={() =>
              onChange({ ...rest, endsAt: rest.endsAt + 15_000, total: rest.total + 15 })
            }
          >
            +15 s
          </Button>
          <Button className="h-12 rounded-full px-5" onClick={() => onChange(null)}>
            Saltar
          </Button>
        </div>
        {rest.next && (
          <p className="-mt-2 px-4 pb-4 text-sm text-muted-foreground">Sigue: {rest.next}</p>
        )}
      </div>
    </div>
  )
}
