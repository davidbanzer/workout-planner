import { useRef, useState } from 'react'
import { Check, ChevronLeft, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LEVELS, type Level, type Muscle } from '@/features/exercises/domain/types'
import { LevelMeter } from '@/features/exercises/components/LevelMeter'
import { MuscleMap } from '@/features/exercises/components/MuscleMap'
import { cn } from '@/lib/utils'
import {
  DAYS,
  profileSchema,
  type DaysPerWeek,
  type Emphasis,
  type Goal,
  type Profile,
  type Sex,
} from './profile.schema'
import { emphasisLabel, goalLabel } from './labels'

type Draft = Partial<Profile>

interface Props {
  initial?: Profile
  /** Paso inicial (1..n), para editar una respuesta puntual */
  startStep?: number
  /** Nombres de los días para un número de días: lo provee la feature de rutina */
  describeDays: (days: DaysPerWeek) => string[]
  submitLabel: string
  onDone: (profile: Profile) => void
  /** Editar solo `startStep`: sin avance automático, guarda desde ese paso y "atrás" cancela */
  single?: boolean
  onCancel?: () => void
}

const LEVEL_TEXT: Record<Level, [string, string]> = {
  beginner: ['Principiante', 'Estoy empezando o vuelvo después de varios meses'],
  intermediate: ['Intermedio', 'Entreno seguido hace más de 6 meses'],
  advanced: ['Avanzado', 'Más de 2 años y domino la técnica de los básicos'],
}

const GOAL_TEXT: Record<Goal, string> = {
  hypertrophy: 'De 8 a 12 repeticiones y descansos de 1 a 2 minutos',
  strength: 'Pocas repeticiones con más peso y descansos largos',
  fat_loss: 'Más repeticiones, descansos cortos y cardio al final',
  endurance: 'Muchas repeticiones con poco descanso',
}

const EMPHASIS_TEXT: Record<Emphasis, [string, Muscle[], 'front' | 'back']> = {
  balanced: [
    'Todo el cuerpo por igual',
    ['chest', 'front_delts', 'side_delts', 'biceps', 'abs', 'quads', 'adductors'],
    'front',
  ],
  upper: [
    'Más trabajo de pecho, espalda, hombros y brazos',
    ['chest', 'front_delts', 'side_delts', 'biceps', 'forearms', 'traps'],
    'front',
  ],
  lower: [
    'Más trabajo de glúteos, piernas y cadera',
    ['glutes', 'abductors', 'hamstrings', 'calves'],
    'back',
  ],
}

export function ProfileWizard({
  initial,
  startStep = 1,
  describeDays,
  submitLabel,
  onDone,
  single,
  onCancel,
}: Props) {
  const [draft, setDraft] = useState<Draft>(initial ?? { heightCm: 170, weightKg: 70 })
  const [step, setStep] = useState(startStep)
  const advanceTimer = useRef<number>(undefined)

  const set = (patch: Draft) => setDraft((d) => ({ ...d, ...patch }))
  // Elegir una opción avanza solo: la pausa deja ver qué se marcó
  const pick = (patch: Draft) => {
    set(patch)
    if (single) return
    window.clearTimeout(advanceTimer.current)
    advanceTimer.current = window.setTimeout(() => next({ ...draft, ...patch }), 220)
  }

  const steps = [
    {
      title: '¿Eres hombre o mujer?',
      hint: 'Lo usamos para sugerirte qué zona priorizar. La rutina es igual de completa para ambos.',
      valid: draft.sex !== undefined,
      body: (
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ['male', 'Hombre'],
              ['female', 'Mujer'],
            ] as [Sex, string][]
          ).map(([sex, label]) => (
            <Tile
              key={sex}
              selected={draft.sex === sex}
              onClick={() =>
                // Primera vez: sugerimos énfasis según el sexo; después respeta lo elegido
                pick({ sex, emphasis: draft.emphasis ?? (sex === 'female' ? 'lower' : 'balanced') })
              }
              className="min-h-28 items-center justify-center"
            >
              <span className="text-3xl font-display">{label}</span>
            </Tile>
          ))}
        </div>
      ),
    },
    {
      title: 'Tu altura y tu peso',
      hint: 'Si hace falta, priorizamos ejercicios con apoyo y cardio de bajo impacto.',
      valid:
        profileSchema.shape.heightCm.safeParse(draft.heightCm).success &&
        profileSchema.shape.weightKg.safeParse(draft.weightKg).success,
      body: (
        <div className="space-y-3">
          <NumberStepper
            label="Altura"
            unit="cm"
            value={draft.heightCm}
            min={120}
            max={230}
            onChange={(heightCm) => set({ heightCm })}
          />
          <NumberStepper
            label="Peso"
            unit="kg"
            value={draft.weightKg}
            min={30}
            max={250}
            onChange={(weightKg) => set({ weightKg })}
          />
        </div>
      ),
    },
    {
      title: '¿Cuánta experiencia tienes?',
      valid: draft.level !== undefined,
      body: (
        <div className="space-y-3">
          {LEVELS.map((level) => (
            <Tile key={level} selected={draft.level === level} onClick={() => pick({ level })}>
              <TileText title={LEVEL_TEXT[level][0]} text={LEVEL_TEXT[level][1]} />
              <LevelMeter level={level} className="self-center" />
            </Tile>
          ))}
        </div>
      ),
    },
    {
      title: '¿Qué quieres lograr?',
      valid: draft.goal !== undefined,
      body: (
        <div className="space-y-3">
          {(Object.keys(GOAL_TEXT) as Goal[]).map((goal) => (
            <Tile key={goal} selected={draft.goal === goal} onClick={() => pick({ goal })}>
              <TileText title={goalLabel[goal]} text={GOAL_TEXT[goal]} />
            </Tile>
          ))}
        </div>
      ),
    },
    {
      title: '¿Cuántos días por semana puedes entrenar?',
      valid: draft.daysPerWeek !== undefined,
      body: (
        <div>
          <div className="grid grid-cols-5 gap-2">
            {DAYS.map((d) => (
              <Tile
                key={d}
                selected={draft.daysPerWeek === d}
                onClick={() => set({ daysPerWeek: d })}
                className="aspect-square items-center justify-center p-0"
                aria-label={`${d} días`}
              >
                <span className="text-4xl font-display tabular-nums">{d}</span>
              </Tile>
            ))}
          </div>
          {draft.daysPerWeek && (
            <div className="mt-6" aria-live="polite">
              <p className="text-sm text-muted-foreground">Así se reparte tu semana</p>
              <ol className="mt-3 flex flex-wrap gap-2">
                {describeDays(draft.daysPerWeek).map((title, i) => (
                  <li
                    key={`${i}-${title}`}
                    className="flex items-center gap-2 rounded-full bg-card py-1.5 pr-3.5 pl-1.5 text-sm font-medium"
                  >
                    <span className="grid size-6 place-items-center rounded-full bg-secondary text-xs tabular-nums">
                      {i + 1}
                    </span>
                    {title}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      ),
    },
    {
      title: '¿Quieres priorizar alguna zona?',
      hint: 'Sumamos ejercicios de esa zona sin dejar de entrenar el resto.',
      valid: draft.emphasis !== undefined,
      body: (
        <div className="space-y-3">
          {(Object.keys(EMPHASIS_TEXT) as Emphasis[]).map((emphasis) => {
            const [text, muscles, view] = EMPHASIS_TEXT[emphasis]
            return (
              <Tile
                key={emphasis}
                selected={draft.emphasis === emphasis}
                onClick={() => set({ emphasis })}
              >
                <div className="w-9 shrink-0">
                  <MuscleMap view={view} primary={muscles} className="stroke-card" />
                </div>
                <TileText title={emphasisLabel[emphasis]} text={text} />
              </Tile>
            )
          })}
        </div>
      ),
    },
  ]

  const total = steps.length
  const current = steps[step - 1]!
  const isLast = single || step === total

  function next(d: Draft = draft) {
    if (!isLast) return setStep(step + 1)
    const parsed = profileSchema.safeParse(d)
    if (parsed.success) onDone(parsed.data)
  }

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <div className="flex items-center gap-3 pt-2">
        <Button
          variant="ghost"
          size="icon"
          className="size-11 shrink-0 rounded-full"
          onClick={() => (single ? onCancel?.() : setStep(step - 1))}
          disabled={!single && step === 1}
          aria-label={single ? 'Cancelar' : 'Paso anterior'}
        >
          <ChevronLeft className="size-5" />
        </Button>
        <div
          role="progressbar"
          aria-label="Progreso"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={step}
          aria-valuetext={`Paso ${step} de ${total}`}
          className={cn('flex flex-1 gap-1.5', single && 'invisible')}
        >
          {steps.map((s, i) => (
            <span
              key={s.title}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-colors',
                i < step ? 'bg-primary' : 'bg-border',
              )}
            />
          ))}
        </div>
      </div>

      <section
        key={step}
        className="mt-8 flex-1 animate-in duration-300 fade-in slide-in-from-right-4"
      >
        <h1 className="text-[2.5rem] font-display text-balance">{current.title}</h1>
        {current.hint && <p className="mt-3 text-muted-foreground">{current.hint}</p>}
        <div className="mt-8">{current.body}</div>
      </section>

      <Button
        size="lg"
        className="mt-8 h-14 w-full rounded-2xl text-base font-semibold"
        disabled={!current.valid}
        onClick={() => next()}
      >
        {isLast ? submitLabel : 'Siguiente'}
      </Button>
    </div>
  )
}

function Tile({
  selected,
  className,
  children,
  ...props
}: React.ComponentProps<'button'> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'relative flex w-full gap-4 rounded-2xl border-2 bg-card p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        selected ? 'border-primary bg-primary/10' : 'border-transparent',
        className,
      )}
      {...props}
    >
      {children}
      {selected && (
        <Check
          className="absolute top-2 right-2 size-4 rounded-full bg-primary p-0.5 text-primary-foreground"
          aria-hidden
        />
      )}
    </button>
  )
}

function TileText({ title, text }: { title: string; text: string }) {
  return (
    <span className="flex-1">
      <span className="block text-lg font-semibold">{title}</span>
      <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
    </span>
  )
}

function NumberStepper({
  label,
  unit,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  unit: string
  value?: number
  min: number
  max: number
  onChange: (v: number) => void
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v))
  const id = `num-${label}`
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-card p-4">
      <label htmlFor={id} className="flex-1 text-lg font-semibold">
        {label}
      </label>
      <Button
        variant="secondary"
        size="icon"
        className="size-11 rounded-full"
        onClick={() => onChange(clamp((value ?? min) - 1))}
        aria-label={`Restar 1 ${unit}`}
      >
        <Minus />
      </Button>
      <span className="flex items-baseline gap-1">
        <input
          id={id}
          inputMode="numeric"
          value={value ?? ''}
          onChange={(e) => {
            const n = Number(e.target.value.replace(/\D/g, ''))
            onChange(Number.isFinite(n) ? n : min)
          }}
          onBlur={() => value !== undefined && onChange(clamp(value))}
          className="w-16 bg-transparent text-center text-4xl font-display tabular-nums outline-none focus-visible:text-primary"
        />
        <span className="text-sm text-muted-foreground">{unit}</span>
      </span>
      <Button
        variant="secondary"
        size="icon"
        className="size-11 rounded-full"
        onClick={() => onChange(clamp((value ?? min) + 1))}
        aria-label={`Sumar 1 ${unit}`}
      >
        <Plus />
      </Button>
    </div>
  )
}
