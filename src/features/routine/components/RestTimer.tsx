import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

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
    onChange(null)
  }, [left, onChange])

  return (
    <div
      role="timer"
      aria-label="Descanso"
      className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 mx-auto max-w-lg animate-in px-3 duration-200 fade-in slide-in-from-bottom-4"
    >
      <div className="overflow-hidden rounded-3xl border border-primary/30 bg-card shadow-2xl shadow-black/50">
        <div
          className="h-1 bg-primary transition-[width] duration-300 ease-linear"
          style={{ width: `${(left / rest.total) * 100}%` }}
        />
        <div className="flex items-center gap-3 p-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted-foreground">Descanso</p>
            <p className="text-5xl font-display text-primary tabular-nums" aria-live="off">
              {fmt(left)}
            </p>
            {rest.next && (
              <p className="mt-1 truncate text-sm text-muted-foreground">Sigue: {rest.next}</p>
            )}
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
      </div>
    </div>
  )
}
