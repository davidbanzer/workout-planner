import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { cn } from '@/lib/utils'
import { motionFor, VIEWBOX, type ResolvedMotion } from '../../data/motions'
import { contact, cycle, lerpPose, solve, type Vec } from '../../domain/skeleton'
import type { Exercise } from '../../domain/types'
import { Figure } from './Figure'

const PERIOD_MS = 3200

/** Qué segmentos trabajan: los que rodean a una articulación que cambia de ángulo */
function activeSegments(m: ResolvedMotion): Set<string> {
  const view = m.view ?? 'side'
  const [a, b] = [solve(m.a, view), solve(m.b, view)]
  const moved = (x: number, y: number) => Math.abs(x - y) > 15
  const out = new Set<string>()
  if (moved(a.torso, b.torso)) out.add('torso')
  for (const k of ['arm', 'armB', 'leg', 'legB'] as const) {
    const [pa, da] = a[k].angles
    const [pb, db] = b[k].angles
    if (moved(da - pa, db - pb)) out.add(`${k}.0`).add(`${k}.1`)
    if (moved(pa - a.torso, pb - b.torso)) out.add(`${k}.0`)
  }
  const SEG_KEY = { upper: 'arm.0', fore: 'arm.1', thigh: 'leg.0', shin: 'leg.1' } as const
  for (const seg of m.focus ?? []) {
    if (seg === 'torso') out.add('torso')
    else out.add(SEG_KEY[seg]).add(SEG_KEY[seg].replace('.', 'B.'))
  }
  return out
}

/** Recorrido del punto de contacto entre las dos poses; undefined si casi no se mueve */
function travel(m: ResolvedMotion): Vec[] | undefined {
  const view = m.view ?? 'side'
  const steps = Array.from({ length: 17 }, (_, i) => solve(lerpPose(m.a, m.b, i / 16), view))
  return [m.tool.at, 'hip' as const, 'shoulder' as const]
    .map((at) => steps.map((s) => contact(s, at, false)))
    .find((p) => Math.hypot(p[16]![0] - p[0]![0], p[16]![1] - p[0]![1]) > 12)
}

/**
 * Animación de la técnica: figura que va de la posición inicial a la final, con su equipo.
 * `detailed` suma el recorrido del movimiento y el botón de pausa, para la ficha del ejercicio.
 */
export function ExerciseAnimation({
  exercise,
  className,
  detailed,
}: {
  exercise: Exercise
  className?: string
  detailed?: boolean
}) {
  const motion = useMemo(() => motionFor(exercise), [exercise])
  const active = useMemo(() => (motion ? activeSegments(motion) : new Set<string>()), [motion])
  const path = useMemo(() => (motion && detailed ? travel(motion) : undefined), [motion, detailed])
  const reduced = useReducedMotion()
  const [choice, setChoice] = useState<boolean>()
  const playing = choice ?? !reduced
  const ref = useRef<SVGSVGElement>(null)
  const elapsed = useRef(0)
  const [t, setT] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el || !playing || !motion) return
    let frame = 0
    let last = 0
    const tick = (now: number) => {
      // Acumula solo el tiempo en movimiento: al pausar o salir de pantalla sigue desde donde quedó
      if (last) elapsed.current += now - last
      last = now
      setT(cycle(elapsed.current / PERIOD_MS))
      frame = requestAnimationFrame(tick)
    }
    // Solo anima lo que está en pantalla
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      last = 0
      if (entry?.isIntersecting) frame = requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [motion, playing])

  if (!motion) return null
  const view = motion.view ?? 'side'
  const viewBox = motion.viewBox ?? VIEWBOX
  const [vx, , vw, vh] = viewBox.split(' ').map(Number) as [number, number, number, number]
  const figure = { motion, active }

  return (
    <div
      className={cn('relative overflow-hidden [--surface:var(--card)]', className)}
      style={{ viewTransitionName: `ej-${exercise.id}` }}
    >
      <svg
        ref={ref}
        viewBox={viewBox}
        role="img"
        aria-label={`Cómo se mueve: ${exercise.name}`}
        // Proporción explícita por Safari, igual que en MuscleMap
        style={{ aspectRatio: `${vw} / ${vh}` }}
        className="block h-auto max-h-[inherit] w-full overflow-visible"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {/* El piso sigue más allá del cuadro: llega a los bordes de la tarjeta aunque sea más ancha */}
        <line
          x1={vx - vw}
          x2={vx + 2 * vw}
          y1={143}
          y2={143}
          className="stroke-border"
          strokeWidth={2}
        />
        {motion.props?.map((d) => (
          <path key={d} d={d} className="stroke-border" strokeWidth={4} />
        ))}
        {path && (
          <polyline
            points={path.join(' ')}
            className="stroke-primary/50"
            strokeWidth={1.6}
            strokeDasharray="0.1 4"
          />
        )}
        {!playing && t === 0 ? (
          <>
            <g opacity={0.3}>
              <Figure s={solve(motion.a, view)} effort={0} {...figure} />
            </g>
            <Figure s={solve(motion.b, view)} effort={1} {...figure} />
          </>
        ) : (
          <Figure s={solve(lerpPose(motion.a, motion.b, t), view)} effort={t} {...figure} />
        )}
      </svg>
      {detailed && (
        <button
          type="button"
          onClick={() => setChoice(!playing)}
          aria-label={playing ? 'Pausar animación' : 'Reproducir animación'}
          className="absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-secondary text-secondary-foreground transition-transform outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-90"
        >
          {playing ? (
            <Pause className="size-5" aria-hidden />
          ) : (
            <Play className="size-5" aria-hidden />
          )}
        </button>
      )}
    </div>
  )
}
