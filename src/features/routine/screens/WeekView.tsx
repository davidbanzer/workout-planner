import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Check, Repeat, Shuffle, SlidersHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { BodyMap, getExercise, levelLabel } from '@/features/exercises'
import { emphasisLabel, goalLabel } from '@/features/profile'
import { cn } from '@/lib/utils'
import { MonthGrid } from '../components/MonthGrid'
import { summarizeDay } from '../domain/daySummary'
import { nextDay, toISODate, weekOf } from '../domain/month'
import type { WeekPlan } from '../domain/types'
import { usePlanStore } from '../usePlanStore'

const shortDate = new Intl.DateTimeFormat('es', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const formatDay = (iso: string) => shortDate.format(new Date(`${iso}T12:00:00`))

export function WeekView({ plan }: { plan: WeekPlan }) {
  const { profile } = plan
  const history = usePlanStore((s) => s.history)
  const restartCycle = usePlanStore((s) => s.restartCycle)
  const [today] = useState(() => toISODate(new Date()))
  const next = nextDay(plan, history, today)
  const mine = history.filter((h) => h.planId === plan.id)
  const doneThisWeek = new Set(
    mine.filter((h) => weekOf(plan, h.date) === next.week).map((h) => h.day),
  )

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
    <div>
      <header className="pt-2">
        <h1 className="text-5xl font-display md:text-6xl">Tu semana</h1>
        <p className="mt-2 text-muted-foreground">
          {profile.daysPerWeek} días para {goalLabel[profile.goal].toLowerCase()}, nivel{' '}
          {levelLabel[profile.level].toLowerCase()}
          {profile.emphasis !== 'balanced' &&
            `, con foco en ${emphasisLabel[profile.emphasis].toLowerCase()}`}
          .
        </p>
      </header>

      <div className="mt-6 grid gap-6 md:grid-cols-2 md:grid-rows-[auto_auto_1fr] md:items-start">
        {next.cycleComplete ? (
          <section className="rounded-3xl bg-primary p-5 text-primary-foreground">
            <h2 className="text-3xl font-display">Completaste tu mes</h2>
            <p className="mt-1 text-sm opacity-80">
              Hiciste {mine.length} sesiones en 4 semanas. Repite la rutina o pide otra variante
              para darle un estímulo nuevo.
            </p>
            <Button
              variant="secondary"
              className="mt-4 h-12 w-full rounded-2xl"
              onClick={restartCycle}
            >
              <Repeat aria-hidden /> Empezar otro mes
            </Button>
          </section>
        ) : (
          <MonthGrid
            plan={plan}
            history={history}
            week={next.week}
            next={next.weekComplete ? -1 : next.day}
          />
        )}

        <ol className="space-y-3 md:col-start-2 md:row-span-3 md:row-start-1">
          {plan.days.map((day, i) => {
            const s = summarizeDay(day, getExercise)
            const done = doneThisWeek.has(i)
            const isNext = !next.cycleComplete && !next.weekComplete && next.day === i
            return (
              <li key={`${i}-${day.title}`}>
                <Link
                  to="/plan/$day"
                  params={{ day: String(i + 1) }}
                  className={cn(
                    'flex items-center gap-4 rounded-3xl bg-card p-4 transition outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]',
                    isNext && 'ring-2 ring-primary',
                  )}
                >
                  <span className="flex w-8 justify-center text-5xl font-display text-primary tabular-nums">
                    {done ? (
                      <Check className="size-7" strokeWidth={3} aria-label="Hecho esta semana" />
                    ) : (
                      i + 1
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    {isNext && <p className="text-sm font-semibold text-primary">Te toca</p>}
                    <p className="text-lg leading-tight font-semibold">{day.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {day.items.length} ejercicios, {s.minutes} min
                    </p>
                  </div>
                  <BodyMap
                    primary={s.primary}
                    secondary={s.secondary}
                    className="w-16 shrink-0 *:stroke-card min-[400px]:w-20"
                    style={{ viewTransitionName: `dia-${i}` }}
                  />
                </Link>
              </li>
            )
          })}
        </ol>

        {mine.length > 0 && (
          <section aria-labelledby="recent">
            <h2 id="recent" className="text-2xl font-display">
              Últimas sesiones
            </h2>
            <ul className="mt-2">
              {mine.slice(0, 5).map((h) => (
                <li
                  key={h.id}
                  className="flex items-baseline justify-between gap-4 border-b border-border/60 py-3 last:border-0"
                >
                  <span>
                    <span className="font-semibold">{h.title}</span>{' '}
                    <span className="text-sm text-muted-foreground">{formatDay(h.date)}</span>
                  </span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {h.setsDone} de {h.totalSets} series
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="grid grid-cols-2 gap-3">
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
    </div>
  )
}
