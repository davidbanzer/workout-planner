import { Link, useCanGoBack, useRouter } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExerciseAnimation } from '../components/animation/ExerciseAnimation'
import { ExerciseRow } from '../components/ExerciseRow'
import { LevelMeter } from '../components/LevelMeter'
import { BodyMap } from '../components/MuscleMap'
import { catalog } from '../data/catalog'
import { findAlternatives } from '../domain/findAlternatives'
import type { Exercise, Muscle } from '../domain/types'
import { equipmentLabel, levelLabel, muscleLabel, patternLabel } from '../labels'

export function ExerciseDetail({ exercise: e }: { exercise: Exercise }) {
  const alternatives = findAlternatives(e, catalog).slice(0, 4)
  return (
    <article>
      <BackLink />
      <h1 className="mt-2 text-[2.75rem] font-display text-balance md:text-6xl">{e.name}</h1>

      {/* En teléfono, una columna en orden de lectura; desde md, lo visual a la izquierda */}
      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-x-10">
        <ExerciseAnimation
          key={e.id}
          exercise={e}
          detailed
          className="max-h-[42dvh] min-h-52 rounded-3xl bg-card md:max-h-[min(24rem,80dvh)]"
        />

        <div>
          <dl className="grid grid-cols-3 divide-x divide-border border-y border-border py-4 text-center">
            <Fact term="Equipo">{equipmentLabel[e.equipment]}</Fact>
            <Fact term="Movimiento">{patternLabel[e.pattern]}</Fact>
            <Fact term="Nivel">
              <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5">
                <LevelMeter level={e.minLevel} />
                {levelLabel[e.minLevel]}
              </span>
            </Fact>
          </dl>
          {e.setup && (
            <section className="mt-8 rounded-3xl bg-card p-5" aria-labelledby="setup">
              <h2 id="setup" className="text-2xl font-display">
                {e.equipment === 'cable' ? 'Prepara la polea' : 'Prepara la máquina'}
              </h2>
              <ul className="mt-3 space-y-3">
                {e.setup.map((step) => (
                  <li key={step} className="flex gap-3 leading-snug">
                    <span
                      className="mt-1.5 size-2 shrink-0 rounded-full bg-highlight"
                      aria-hidden
                    />
                    {step}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="mt-8" aria-labelledby="how">
            <h2 id="how" className="text-3xl font-display">
              Cómo hacerlo
            </h2>
            <ol className="mt-4 space-y-4">
              {e.cues.map((cue, i) => (
                <li key={cue} className="flex gap-4">
                  <span className="w-6 shrink-0 text-3xl font-display text-primary tabular-nums">
                    {i + 1}
                  </span>
                  <p className="pt-1 leading-relaxed">{cue}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section aria-labelledby="muscles">
          <h2 id="muscles" className="text-3xl font-display">
            Músculos que trabaja
          </h2>
          <div className="mt-4 flex items-center gap-6 rounded-3xl bg-card p-5">
            <BodyMap
              primary={e.primaryMuscles}
              secondary={e.secondaryMuscles}
              animate
              className="w-[45%] max-w-44 shrink-0 *:stroke-card"
            />
            <div className="min-w-0 space-y-4">
              <MuscleGroup title="Principal" dot="bg-primary" muscles={e.primaryMuscles} strong />
              {e.secondaryMuscles.length > 0 && (
                <MuscleGroup title="Secundario" dot="bg-primary/35" muscles={e.secondaryMuscles} />
              )}
            </div>
          </div>
        </section>

        <section aria-labelledby="alternatives">
          <h2 id="alternatives" className="text-3xl font-display">
            Si la máquina está ocupada
          </h2>
          <p className="mt-1 text-muted-foreground">
            Trabajan lo mismo con otro equipo o variante.
          </p>
          <ul className="mt-2">
            {alternatives.map((a) => (
              <ExerciseRow key={a.exercise.id} exercise={a.exercise} />
            ))}
          </ul>
        </section>
      </div>
    </article>
  )
}

/** Vuelve a donde estabas (tu entrenamiento o el catálogo con sus filtros); si abriste el link directo, al catálogo */
function BackLink() {
  const router = useRouter()
  const canGoBack = useCanGoBack()
  return (
    <Link
      to="/exercises"
      onClick={(ev) => {
        if (!canGoBack || ev.metaKey || ev.ctrlKey || ev.shiftKey) return
        ev.preventDefault()
        router.history.back()
      }}
      className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full pr-3 pl-1 text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ChevronLeft className="size-5" aria-hidden /> {canGoBack ? 'Volver' : 'Ejercicios'}
    </Link>
  )
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-2">
      <dt className="text-xs text-muted-foreground">{term}</dt>
      <dd className="text-sm font-semibold">{children}</dd>
    </div>
  )
}

function MuscleGroup({
  title,
  dot,
  muscles,
  strong,
}: {
  title: string
  /** Color con el que ese grupo aparece en la figura */
  dot: string
  muscles: readonly Muscle[]
  strong?: boolean
}) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className={cn('size-2.5 rounded-full', dot)} aria-hidden />
        {title}
      </h3>
      <ul className={cn('mt-1 leading-snug', strong && 'text-lg font-semibold')}>
        {muscles.map((m) => (
          <li key={m}>{muscleLabel[m]}</li>
        ))}
      </ul>
    </div>
  )
}
