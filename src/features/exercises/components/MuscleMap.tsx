import { cn } from '@/lib/utils'
import type { View } from '../domain/muscleView'
import type { Muscle } from '../domain/types'

interface Region {
  muscles: readonly Muscle[]
  d: string
}

// Mitad izquierda de la figura (viewBox 120×215, eje en x=60); la derecha se dibuja espejada.
const SHOULDER = 'M43 39C35 39 29 45 29 53C29 57 30 60 32 62C34 55 38 49 45 46Z'
const UPPER_ARM = 'M31 62C28 70 27 79 28 87L36 87C37 79 38 70 39 61C36 60 33 60 31 62Z'
const FOREARM = 'M28 90C26 99 25 109 26 119L32 119C33 109 35 99 37 90Z'

const REGIONS: Record<View, Region[]> = {
  front: [
    { muscles: ['traps'], d: 'M54 31C52 35 48 38 43 40L52 41L57 36Z' },
    { muscles: ['front_delts', 'side_delts'], d: SHOULDER },
    { muscles: ['chest'], d: 'M59.5 41L47 42C41 44 38 49 39 56C40 62 48 65 59.5 62Z' },
    { muscles: ['biceps'], d: UPPER_ARM },
    { muscles: ['forearms'], d: FOREARM },
    { muscles: ['obliques'], d: 'M47 64L40 62C39 73 40 85 44 97L50 100C48 88 47 76 47 64Z' },
    { muscles: ['abs'], d: 'M59.5 64L49 64C48 76 49 89 51 101L59.5 103Z' },
    {
      muscles: ['quads'],
      d: 'M43 104C38 118 37 135 39 150C41 156 45 158 49 157C52 141 55 126 57 111L50 104Z',
    },
    {
      muscles: ['adductors'],
      d: 'M58 110C56 125 53 141 50 157C53 155 55 150 56 145C58 133 59 121 59 112Z',
    },
    { muscles: ['calves'], d: 'M40 166C38 178 39 191 42 203L48 203C50 191 51 178 50 166Z' },
  ],
  back: [
    { muscles: ['lats'], d: 'M41 57C39 68 41 81 47 93L59.5 97L59.5 68L46 60Z' },
    { muscles: ['upper_back'], d: 'M44 44L50 46L59.5 60L59.5 68L46 60C42 56 41 50 44 44Z' },
    { muscles: ['traps'], d: 'M59.5 27L54 33C50 36 46 38 43 40L50 46L59.5 60Z' },
    { muscles: ['rear_delts', 'side_delts'], d: SHOULDER },
    { muscles: ['triceps'], d: UPPER_ARM },
    { muscles: ['forearms'], d: FOREARM },
    { muscles: ['lower_back'], d: 'M56 72C54 81 53 91 52.5 101L59.5 103.5L59.5 70Z' },
    { muscles: ['abductors'], d: 'M43 98L50 101C46 105 43 110 41 115C39 109 40 103 43 98Z' },
    {
      muscles: ['glutes'],
      d: 'M44 103C40 111 41 123 48 127C54 129 59 125 59.5 119L59.5 105L51 102Z',
    },
    {
      muscles: ['hamstrings'],
      d: 'M42 129C39 140 39 151 42 159L50 159C53 148 56 138 58 128C54 131 47 131 42 129Z',
    },
    { muscles: ['calves'], d: 'M40 166C36 176 37 188 42 198L48 198C52 188 53 176 50 166Z' },
  ],
}

// Partes sin músculo asociado: dan forma a la figura
const NEUTRAL = [
  'M55 27L65 27L66 34L54 34Z',
  'M29 120C25.5 120 25 124 25.5 127C26 130 28 131 29.5 131C32 131 33 128 32.5 124C32 121 31 120 29 120Z',
  'M41 158C40 160 41 163 45 164C49 164 50 161 49 159C47 158 43 157 41 158Z',
  'M40 205C39 208 41 211 46 211C50 211 51 208 49 205Z',
]
const MIRROR = 'matrix(-1 0 0 1 120 0)'

interface MuscleMapProps {
  primary: readonly Muscle[]
  secondary?: readonly Muscle[]
  view: View
  /** Halo sobre los músculos principales; para tamaños grandes */
  glow?: boolean
  /** Enciende los músculos principales de a uno al montar (respeta movimiento reducido) */
  animate?: boolean
  /** Por defecto ocupa el ancho del contenedor. El trazo separa las placas: debe ser el color del fondo donde se dibuja (stroke-card, stroke-background) */
  className?: string
}

export function MuscleMap({
  primary,
  secondary = [],
  view,
  glow,
  animate,
  className,
}: MuscleMapProps) {
  const fillFor = (muscles: readonly Muscle[]) =>
    muscles.some((m) => primary.includes(m))
      ? 'fill-primary'
      : muscles.some((m) => secondary.includes(m))
        ? 'fill-primary/35'
        : 'fill-border'

  const shapes = (
    <>
      {NEUTRAL.map((d) => (
        <path key={d} d={d} className="fill-border/60" />
      ))}
      {REGIONS[view].map(({ muscles, d }, i) => (
        <path
          key={d}
          d={d}
          style={animate ? ({ '--i': i } as React.CSSProperties) : undefined}
          className={cn(
            fillFor(muscles),
            animate && muscles.some((m) => primary.includes(m)) && 'animate-light-up',
            glow &&
              muscles.some((m) => primary.includes(m)) &&
              '[filter:drop-shadow(0_0_5px_var(--glow))]',
          )}
        />
      ))}
      {view === 'front' && <path d="M49 76.5H59.5M49.5 89.5H59.5" fill="none" />}
    </>
  )

  return (
    <svg
      viewBox="0 0 120 215"
      aria-hidden
      // Ancho y proporción explícitos: sin ellos Safari calcula mal el SVG en grid y flex (se desborda o colapsa)
      className={cn('block aspect-[120/215] h-auto w-full stroke-background', className)}
      strokeWidth={1.6}
      strokeLinejoin="round"
    >
      <ellipse cx="60" cy="15" rx="9.5" ry="11.5" className="fill-border/60" />
      {shapes}
      <g transform={MIRROR}>{shapes}</g>
    </svg>
  )
}

/** Figura de frente y de espalda, lado a lado */
export function BodyMap({
  className,
  style,
  ...map
}: Omit<MuscleMapProps, 'view'> & { style?: React.CSSProperties }) {
  return (
    <div className={cn('grid grid-cols-2 gap-[6%]', className)} style={style}>
      <MuscleMap view="front" {...map} />
      <MuscleMap view="back" {...map} />
    </div>
  )
}
