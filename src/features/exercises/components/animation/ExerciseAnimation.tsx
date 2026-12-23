import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, Rotate3d } from 'lucide-react'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { cn } from '@/lib/utils'
import { MOTIONS, type Motion } from '../../data/motions'
import { body, partsOf } from '../../domain/body'
import { fit, projector, ring, type Camera } from '../../domain/scene'
import { cycle, len, lerpPose, solve, sub, type Vec } from '../../domain/skeleton'
import type { Exercise } from '../../domain/types'
import { Scene } from './Scene'

const PERIOD_MS = 3200
/** Ancho sobre alto del cuadro, igual para todos los ejercicios */
const ASPECT = 1.07
const FLOOR = ring([0, 0, 0], 62, 40).map(([x, y]): Vec => [x, 0, y])

const poseAt = (m: Motion, t: number) => solve(lerpPose(m.a, m.b, t))

function sceneAt(m: Motion, t: number) {
  const s = poseAt(m, t)
  return [...body(s), ...(m.gear?.(s, t) ?? [])]
}

/** Recorrido de lo que más se mueve: las manos, los pies o la cadera */
function travel(m: Motion): Vec[][] {
  const steps = Array.from({ length: 17 }, (_, i) => poseAt(m, i / 16))
  const reach = (path: Vec[]) => len(sub(path[16]!, path[0]!))
  const groups = [
    [steps.map((s) => s.arm.points[2]), steps.map((s) => s.armB.points[2])],
    [steps.map((s) => s.leg.points[2]), steps.map((s) => s.legB.points[2])],
    [steps.map((s) => s.hip.origin)],
  ]
  const most = (g: Vec[][]) => Math.max(...g.map(reach))
  return groups.reduce((a, b) => (most(b) > most(a) ? b : a)).filter((p) => reach(p) > 12)
}

/**
 * Animación de la técnica: figura que va de la posición inicial a la final, con su equipo.
 * `detailed` suma el recorrido, el giro de la vista, la pausa y la leyenda, para la ficha.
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
  const motion = MOTIONS[exercise.id]
  const reduced = useReducedMotion()
  const [choice, setChoice] = useState<boolean>()
  const playing = choice ?? !reduced
  const ref = useRef<SVGSVGElement>(null)
  const elapsed = useRef(0)
  const [t, setT] = useState(0)
  const [turn, setTurn] = useState(0)
  const spin = useRef(0)
  const grab = useRef({ x: 0, turn: 0 })

  useEffect(() => {
    const el = ref.current
    if (!el || !playing || !motion) return
    let frame = 0
    let last = 0
    let painted = 0
    const tick = (now: number) => {
      // Acumula solo el tiempo en movimiento: al pausar o salir de pantalla sigue desde donde quedó
      if (last) elapsed.current += now - last
      last = now
      // Las miniaturas van a la mitad de cuadros: hay varias a la vez
      if (detailed || now - painted > 30) {
        painted = now
        setT(cycle(elapsed.current / PERIOD_MS))
      }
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
  }, [motion, playing, detailed])
  useEffect(() => () => cancelAnimationFrame(spin.current), [])

  const still = useMemo(
    () =>
      motion && {
        frames: [0, 0.5, 1].flatMap((k) => sceneAt(motion, k)),
        paths: detailed ? travel(motion) : [],
        primary: partsOf(exercise.primaryMuscles),
        secondary: partsOf(exercise.secondaryMuscles),
      },
    [motion, detailed, exercise],
  )
  const view = useMemo(() => {
    if (!motion || !still) return
    const camera: Camera = { ...motion.camera, yaw: motion.camera.yaw + turn }
    const project = projector(camera)
    const points = (path: Vec[]) => path.map((p) => project(p).slice(0, 2).join()).join(' ')
    return {
      camera,
      box: fit(still.frames, camera, ASPECT).join(' '),
      floor: points(FLOOR),
      paths: still.paths.map(points),
    }
  }, [motion, still, turn])

  if (!motion || !still || !view) return null
  const { primary, secondary } = still
  const scene = (at: number) => (
    <Scene
      prims={sceneAt(motion, at)}
      camera={view.camera}
      primary={primary}
      secondary={secondary}
      effort={at}
    />
  )

  const rotate = () => {
    cancelAnimationFrame(spin.current)
    if (reduced) return setTurn(turn - 45)
    const start = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, now - start) / 450)
      setTurn(turn - 45 * (1 - (1 - k) ** 3))
      if (k < 1) spin.current = requestAnimationFrame(step)
    }
    spin.current = requestAnimationFrame(step)
  }

  const stage = (
    <div
      className={cn('overflow-hidden [--surface:var(--card)]', className)}
      style={{ viewTransitionName: `ej-${exercise.id}` }}
    >
      <svg
        ref={ref}
        viewBox={view.box}
        role="img"
        aria-label={`Cómo se mueve: ${exercise.name}`}
        // Proporción explícita por Safari, igual que en MuscleMap
        style={{ aspectRatio: ASPECT }}
        className={cn(
          'block h-auto max-h-[inherit] w-full overflow-visible',
          detailed && 'cursor-grab touch-pan-y active:cursor-grabbing',
        )}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        onPointerDown={(ev) => {
          if (!detailed) return
          cancelAnimationFrame(spin.current)
          grab.current = { x: ev.clientX, turn }
          ev.currentTarget.setPointerCapture(ev.pointerId)
        }}
        onPointerMove={(ev) => {
          if (ev.currentTarget.hasPointerCapture(ev.pointerId))
            setTurn(grab.current.turn - (ev.clientX - grab.current.x) * 0.6)
        }}
        // El gesto resultó ser desplazar la página: vuelve a como estaba
        onPointerCancel={() => setTurn(grab.current.turn)}
      >
        <polygon points={view.floor} className="fill-foreground/5" />
        {view.paths.map((points, i) => (
          <polyline
            key={i}
            points={points}
            className="stroke-primary/70"
            strokeWidth={1.6}
            strokeDasharray="0.1 4"
          />
        ))}
        {!playing && t === 0 ? (
          <>
            <g opacity={0.3}>{scene(0)}</g>
            {scene(1)}
          </>
        ) : (
          scene(t)
        )}
      </svg>
    </div>
  )
  if (!detailed) return stage

  return (
    <figure className="self-start">
      {stage}
      <figcaption className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
        <div className="min-w-0 flex-1 space-y-0.5">
          <Key dot="bg-primary">Lo que trabaja</Key>
          {still.frames.some((p) => p.tone === 'touch') && (
            <Key dot="bg-highlight">Dónde agarras o te apoyas</Key>
          )}
          <p>Arrastra la figura para girarla</p>
        </div>
        <StageButton label="Girar la vista" icon={Rotate3d} onClick={rotate} />
        <StageButton
          label={playing ? 'Pausar animación' : 'Reproducir animación'}
          icon={playing ? Pause : Play}
          onClick={() => setChoice(!playing)}
        />
      </figcaption>
    </figure>
  )
}

function StageButton({
  label,
  icon: Icon,
  onClick,
}: {
  label: string
  icon: typeof Pause
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground transition-transform outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-90"
    >
      <Icon className="size-5" aria-hidden />
    </button>
  )
}

function Key({ dot, children }: { dot: string; children: string }) {
  return (
    <p className="flex items-center gap-2">
      <span className={cn('size-2.5 shrink-0 rounded-full', dot)} aria-hidden />
      {children}
    </p>
  )
}
