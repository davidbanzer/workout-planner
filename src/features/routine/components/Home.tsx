import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Clock, ListChecks } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getExercise, MuscleMap, type Muscle } from '@/features/exercises'
import { summarizeDay } from '../domain/daySummary'
import { nextDay, toISODate } from '../domain/month'
import { usePlanStore } from '../usePlanStore'

const HERO_MUSCLES: Muscle[] = [
  'quads',
  'adductors',
  'abs',
  'obliques',
  'chest',
  'front_delts',
  'side_delts',
  'biceps',
  'forearms',
  'calves',
  'traps',
]

/** Inicio: sin plan invita a crearlo; con plan muestra la próxima sesión */
export function Home() {
  const plan = usePlanStore((s) => s.plan)
  const progress = usePlanStore((s) => s.progress)
  const history = usePlanStore((s) => s.history)
  const [now] = useState(() => new Date())
  const today = new Intl.DateTimeFormat('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now)
  if (!plan) return <Welcome />

  // La sesión en curso manda; si no hay, el primer día que falta en la semana del mes
  const next = nextDay(plan, history, toISODate(now))
  const dayIndex = progress?.planId === plan.id ? progress.day : next.day
  const day = plan.days[dayIndex]!
  const s = summarizeDay(day, getExercise)
  const doneSets =
    progress?.planId === plan.id && progress.day === dayIndex
      ? Object.values(progress.done).reduce((a, b) => a + b, 0)
      : 0

  return (
    <div className="pt-6 pb-6">
      <p className="text-muted-foreground first-letter:uppercase">{today}</p>
      <h1 className="mt-2 text-6xl font-display">
        <span className="block text-muted-foreground">
          {doneSets ? 'Sigues con' : next.weekComplete ? 'Semana hecha, extra:' : 'Hoy toca'}
        </span>
        {day.title}
      </h1>

      {/* Alto atado a la pantalla: en teléfonos bajos el botón de empezar tiene que verse sin scroll */}
      <div className="mt-6 grid h-[clamp(8rem,calc(100dvh-27rem),18rem)] grid-cols-2 gap-6 px-8">
        {(['front', 'back'] as const).map((v) => (
          <MuscleMap
            key={v}
            view={v}
            primary={s.primary}
            secondary={s.secondary}
            glow
            className="size-full"
          />
        ))}
      </div>

      <div className="mt-6 flex justify-center gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 font-medium">
          <ListChecks className="size-4 text-primary" aria-hidden /> {day.items.length} ejercicios
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 font-medium">
          <Clock className="size-4 text-primary" aria-hidden /> {s.minutes} min
        </span>
      </div>

      <Button asChild size="lg" className="mt-6 h-14 w-full rounded-2xl text-base font-semibold">
        <Link to="/plan/$day" params={{ day: String(dayIndex + 1) }}>
          {doneSets
            ? `Continuar, llevas ${doneSets} ${doneSets === 1 ? 'serie' : 'series'}`
            : 'Empezar entrenamiento'}
          <ArrowRight aria-hidden />
        </Link>
      </Button>
      <Button asChild variant="ghost" className="mt-2 h-12 w-full rounded-2xl">
        <Link to="/plan">Ver toda la semana</Link>
      </Button>
    </div>
  )
}

function Welcome() {
  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col pt-8">
      <h1 className="text-[3.5rem] font-display text-balance">Entrena con un plan, no a ojo.</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Respondes 6 preguntas y armamos tu semana con series, repeticiones y descansos. Si una
        máquina está ocupada, te mostramos otra que trabaja lo mismo.
      </p>
      <div className="mx-auto my-8 w-40 flex-1">
        <MuscleMap view="front" primary={HERO_MUSCLES} glow animate />
      </div>
      <Button asChild size="lg" className="h-14 w-full rounded-2xl text-base font-semibold">
        <Link to="/profile">
          Crear mi rutina <ArrowRight aria-hidden />
        </Link>
      </Button>
    </div>
  )
}
