import { useCallback, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeftRight,
  Check,
  ChevronLeft,
  Clock,
  Flame,
  HeartPulse,
  ListChecks,
  Trophy,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  ExerciseAnimation,
  getExercise,
  MuscleMap,
  muscleLabel,
  type Exercise,
} from '@/features/exercises'
import { cn } from '@/lib/utils'
import { summarizeDay } from '../domain/daySummary'
import type { PlannedExercise, WeekPlan } from '../domain/types'
import { usePlanStore } from '../usePlanStore'
import { RestTimer, type Rest } from './RestTimer'
import { SwapDrawer } from './SwapDrawer'

interface Props {
  plan: WeekPlan
  /** 0-based */
  dayIndex: number
}

export function DayView({ plan, dayIndex }: Props) {
  const progress = usePlanStore((s) => s.progress)
  const toggleSet = usePlanStore((s) => s.toggleSet)
  const swapExercise = usePlanStore((s) => s.swapExercise)
  const finishSession = usePlanStore((s) => s.finishSession)
  const navigate = useNavigate()
  const [rest, setRest] = useState<Rest | null>(null)
  const [swapping, setSwapping] = useState<{ item: number; exercise: Exercise } | null>(null)
  const onRestChange = useCallback((r: Rest | null) => setRest(r), [])

  const session = progress?.planId === plan.id && progress.day === dayIndex ? progress : undefined
  const swaps = session?.swaps ?? {}
  // El día tal como se entrena hoy: con los cambios por máquina ocupada aplicados
  const base = plan.days[dayIndex]!
  const day = {
    ...base,
    items: base.items.map((it, i) => ({ ...it, exerciseId: swaps[i] ?? it.exerciseId })),
  }
  const summary = summarizeDay(day, getExercise)
  const doneFor = (i: number) => session?.done[i] ?? 0

  function onFinish() {
    finishSession(dayIndex)
    setRest(null)
    toast.success(`${day.title} guardado en tu mes`, {
      description: complete ? 'Sesión completa.' : `${doneSets} de ${totalSets} series.`,
    })
    void navigate({ to: '/plan' })
  }

  function onSwap(exerciseId: string, permanent: boolean) {
    if (!swapping) return
    const before = usePlanStore.getState()
    swapExercise(dayIndex, swapping.item, exerciseId, permanent)
    setSwapping(null)
    toast(`Cambiado por ${getExercise(exerciseId)?.name}`, {
      description: permanent ? 'Guardado en tu rutina.' : 'Solo para hoy.',
      action: {
        label: 'Deshacer',
        onClick: () => usePlanStore.setState({ plan: before.plan, progress: before.progress }),
      },
    })
  }
  const totalSets = day.items.reduce((n, it) => n + it.sets, 0)
  const doneSets = day.items.reduce((n, it, i) => n + Math.min(doneFor(i), it.sets), 0)
  const complete = doneSets === totalSets

  function onSet(i: number, setIdx: number) {
    const item = day.items[i]!
    const marking = setIdx >= doneFor(i)
    toggleSet(dayIndex, i, setIdx)
    const isLastOfDay = marking && doneSets + (setIdx + 1 - doneFor(i)) >= totalSets
    if (!marking || isLastOfDay) return setRest(null)
    const nextItem = setIdx + 1 < item.sets ? item : day.items[i + 1]
    const nextName = nextItem && getExercise(nextItem.exerciseId)?.name
    const nextSet = setIdx + 1 < item.sets ? setIdx + 2 : 1
    setRest({
      endsAt: Date.now() + item.restSec * 1000,
      total: item.restSec,
      next: nextName && `serie ${nextSet} de ${nextName}`,
    })
  }

  return (
    <article className={cn('pb-6', rest && 'pb-40')}>
      <Link
        to="/plan"
        className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full pr-3 pl-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-5" aria-hidden /> Tu semana
      </Link>

      <header className="mt-2 flex items-end gap-4">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">
            Día {dayIndex + 1} de {plan.days.length}
          </p>
          <h1 className="mt-1 text-5xl font-display text-balance">{day.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <Stat icon={ListChecks}>{day.items.length} ejercicios</Stat>
            <Stat icon={Clock}>{summary.minutes} min aprox.</Stat>
          </div>
        </div>
        <div className="flex w-28 shrink-0 gap-1">
          {(['front', 'back'] as const).map((v) => (
            <MuscleMap key={v} view={v} primary={summary.primary} secondary={summary.secondary} />
          ))}
        </div>
      </header>

      <div className="mt-6">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Series hechas</span>
          <span className="font-semibold tabular-nums">
            {doneSets} de {totalSets}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${(doneSets / totalSets) * 100}%` }}
          />
        </div>
      </div>

      <Block icon={Flame} title="Calentamiento, 5 min">
        Cinta o bici suave y después una serie liviana del primer ejercicio.
      </Block>

      <ol className="mt-4 space-y-3">
        {day.items.map((item, i) => (
          <ExerciseItem
            key={`${i}-${item.exerciseId}`}
            item={item}
            index={i}
            done={doneFor(i)}
            swapped={i in swaps}
            onSet={(s) => onSet(i, s)}
            onSwap={(exercise) => setSwapping({ item: i, exercise })}
          />
        ))}
      </ol>

      {day.cardio && (
        <Block icon={HeartPulse} title={`Cardio, ${day.cardio.minutes} min`}>
          {day.cardio.note}
        </Block>
      )}

      {complete && (
        <div
          role="status"
          className="mt-6 flex animate-in items-center gap-4 rounded-3xl bg-primary p-5 text-primary-foreground zoom-in-95 fade-in"
        >
          <Trophy className="size-8 shrink-0" aria-hidden />
          <div>
            <p className="text-3xl font-display">Día completo</p>
            <p className="text-sm opacity-80">
              Hiciste las {totalSets} series. Toca estirar e hidratarse.
            </p>
          </div>
        </div>
      )}

      {doneSets > 0 && (
        <Button
          size="lg"
          variant={complete ? 'default' : 'secondary'}
          className="mt-4 h-14 w-full rounded-2xl text-base font-semibold"
          onClick={onFinish}
        >
          <Check aria-hidden />
          {complete ? 'Terminar entrenamiento' : `Terminar con ${doneSets} de ${totalSets} series`}
        </Button>
      )}

      {rest && <RestTimer rest={rest} onChange={onRestChange} />}

      <SwapDrawer
        exercise={swapping?.exercise ?? null}
        level={plan.profile.level}
        exclude={day.items.map((it) => it.exerciseId)}
        onClose={() => setSwapping(null)}
        onPick={onSwap}
      />
    </article>
  )
}

function ExerciseItem({
  item,
  index,
  done,
  swapped,
  onSet,
  onSwap,
}: {
  item: PlannedExercise
  index: number
  done: number
  swapped: boolean
  onSet: (set: number) => void
  onSwap: (exercise: Exercise) => void
}) {
  const ex = getExercise(item.exerciseId)
  if (!ex) return null
  const finished = done >= item.sets
  return (
    <li
      className={cn(
        'rounded-3xl border-2 bg-card p-4 transition-colors',
        finished ? 'border-primary/40' : 'border-transparent',
      )}
    >
      <div className="flex gap-3">
        <div className="relative w-16 shrink-0 self-start">
          <ExerciseAnimation exercise={ex} className="w-full rounded-2xl bg-background p-1" />
          <span
            className={cn(
              'absolute -top-1.5 -left-1.5 grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums ring-2 ring-card',
              finished ? 'bg-primary text-primary-foreground' : 'bg-secondary',
            )}
            aria-hidden
          >
            {finished ? <Check className="size-3.5" /> : index + 1}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <Link
            to="/exercise/$id"
            params={{ id: ex.id }}
            className="leading-snug font-semibold underline-offset-4 hover:underline"
          >
            {ex.name}
          </Link>
          <p className="truncate text-sm text-muted-foreground">
            {ex.primaryMuscles.map((m) => muscleLabel[m]).join(', ')}
          </p>
          {swapped && (
            <p className="mt-1 inline-flex rounded-full bg-highlight/15 px-2 py-0.5 text-xs font-medium text-highlight">
              Cambiado solo hoy
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="text-3xl font-display whitespace-nowrap tabular-nums">
            {item.sets} × {item.reps}
          </p>
          <p className="text-xs text-muted-foreground">Descanso {item.restSec} s</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <div
          className="flex flex-1 flex-wrap gap-2"
          role="group"
          aria-label={`Series de ${ex.name}`}
        >
          {Array.from({ length: item.sets }, (_, s) => {
            const isDone = s < done
            return (
              <button
                key={s}
                type="button"
                aria-pressed={isDone}
                aria-label={`Serie ${s + 1}`}
                onClick={() => onSet(s)}
                className={cn(
                  'grid size-11 place-items-center rounded-full border-2 font-semibold tabular-nums transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-90',
                  isDone
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border text-muted-foreground',
                )}
              >
                {isDone ? <Check className="size-5" strokeWidth={3} /> : s + 1}
              </button>
            )
          })}
        </div>
        {!finished && (
          <button
            type="button"
            onClick={() => onSwap(ex)}
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-highlight outline-none hover:bg-highlight/10 focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Máquina ocupada: cambiar ${ex.name}`}
            title="Máquina ocupada"
          >
            <ArrowLeftRight className="size-5" aria-hidden />
          </button>
        )}
      </div>
    </li>
  )
}

function Stat({ icon: Icon, children }: { icon: typeof Clock; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 font-medium">
      <Icon className="size-4 text-primary" aria-hidden />
      {children}
    </span>
  )
}

function Block({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Clock
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="mt-4 flex gap-3 rounded-3xl border border-dashed border-border p-4">
      <Icon className="mt-0.5 size-5 shrink-0 text-highlight" aria-hidden />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{children}</p>
      </div>
    </div>
  )
}
