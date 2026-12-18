import { Link } from '@tanstack/react-router'
import { Shuffle, SlidersHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { getExercise, levelLabel, MuscleMap } from '@/features/exercises'
import { goalLabel } from '@/features/profile'
import { summarizeDay } from '../domain/daySummary'
import type { WeekPlan } from '../domain/types'
import { usePlanStore } from '../usePlanStore'

export function WeekView({ plan }: { plan: WeekPlan }) {
  const { profile } = plan

  function regenerate() {
    const prev = usePlanStore.getState()
    prev.regenerate()
    toast('Nueva variante de tu semana', {
      description: 'Mismos días y series, otros ejercicios.',
      action: {
        label: 'Deshacer',
        onClick: () => usePlanStore.setState({ plan: prev.plan, progress: prev.progress }),
      },
    })
  }

  return (
    <div className="pb-6">
      <header className="pt-6">
        <h1 className="text-5xl font-display">Tu semana</h1>
        <p className="mt-2 text-muted-foreground">
          {profile.daysPerWeek} días para {goalLabel[profile.goal].toLowerCase()}, nivel{' '}
          {levelLabel[profile.level].toLowerCase()}.
        </p>
      </header>

      <ol className="mt-6 space-y-3">
        {plan.days.map((day, i) => {
          const s = summarizeDay(day, getExercise)
          return (
            <li key={`${i}-${day.title}`}>
              <Link
                to="/plan/$day"
                params={{ day: String(i + 1) }}
                className="flex items-center gap-4 rounded-3xl bg-card p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]"
              >
                <span className="w-8 text-5xl font-display text-primary tabular-nums">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-lg leading-tight font-semibold">{day.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {day.items.length} ejercicios, {s.minutes} min
                  </p>
                </div>
                <div className="flex w-16 shrink-0 gap-0.5">
                  {(['front', 'back'] as const).map((v) => (
                    <MuscleMap
                      key={v}
                      view={v}
                      primary={s.primary}
                      secondary={s.secondary}
                      className="stroke-card"
                    />
                  ))}
                </div>
              </Link>
            </li>
          )
        })}
      </ol>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="secondary" className="h-12 rounded-2xl" onClick={regenerate}>
          <Shuffle aria-hidden /> Otra variante
        </Button>
        <Button variant="secondary" className="h-12 rounded-2xl" asChild>
          <Link to="/profile">
            <SlidersHorizontal aria-hidden /> Cambiar datos
          </Link>
        </Button>
      </div>
    </div>
  )
}
