import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'
import {
  motionFor,
  VIEWBOX,
  type Contact,
  type Motion,
  type Tool,
  type ToolKind,
} from '../data/motions'
import { cycle, lerpPose, polar, solve, type Skeleton, type Vec } from '../domain/skeleton'
import type { Exercise } from '../domain/types'

const PERIOD_MS = 3200

const reducedQuery = '(prefers-reduced-motion: reduce)'
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(reducedQuery)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches)

type LimbKey = 'arm' | 'armB' | 'leg' | 'legB'
type ResolvedMotion = Motion & { tool: Tool & { kind: ToolKind } }

/** Qué segmentos trabajan: los que rodean a una articulación que cambia de ángulo */
function activeSegments(m: ResolvedMotion): Set<string> {
  const view = m.view ?? 'side'
  const [a, b] = [solve(m.a, view), solve(m.b, view)]
  const moved = (x: number, y: number) => Math.abs(x - y) > 15
  const out = new Set<string>()
  if (moved(a.torso, b.torso)) out.add('torso')
  for (const k of ['arm', 'armB', 'leg', 'legB'] as LimbKey[]) {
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

/** Animación de la técnica: figura que va de la posición inicial a la final, con su equipo */
export function ExerciseAnimation({
  exercise,
  className,
  still,
}: {
  exercise: Exercise
  className?: string
  /** Sin movimiento: la posición final sobre la inicial en transparencia */
  still?: boolean
}) {
  const motion = useMemo(() => motionFor(exercise), [exercise])
  const active = useMemo(() => (motion ? activeSegments(motion) : new Set<string>()), [motion])
  const reduced = useReducedMotion() || Boolean(still)
  const ref = useRef<SVGSVGElement>(null)
  const [t, setT] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el || reduced || !motion) return
    let frame = 0
    let start = 0
    const tick = (now: number) => {
      start ||= now
      setT(cycle((now - start) / PERIOD_MS))
      frame = requestAnimationFrame(tick)
    }
    // Solo anima lo que está en pantalla
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry?.isIntersecting) frame = requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [motion, reduced])

  if (!motion) return null
  const view = motion.view ?? 'side'
  const viewBox = motion.viewBox ?? VIEWBOX
  const [vx, , vw] = viewBox.split(' ').map(Number) as [number, number, number, number]

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      role="img"
      aria-label={`Cómo se mueve: ${exercise.name}`}
      className={cn('stroke-linecap-round', className)}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <line x1={vx} x2={vx + vw} y1={143} y2={143} className="stroke-border" strokeWidth={2} />
      {motion.props?.map((d) => (
        <path key={d} d={d} className="stroke-border" strokeWidth={4} />
      ))}
      {reduced ? (
        <>
          <g opacity={0.3}>
            <Figure s={solve(motion.a, view)} motion={motion} active={active} />
          </g>
          <Figure s={solve(motion.b, view)} motion={motion} active={active} />
        </>
      ) : (
        <Figure s={solve(lerpPose(motion.a, motion.b, t), view)} motion={motion} active={active} />
      )}
    </svg>
  )
}

const BODY = 'stroke-muted-foreground'
const ON = 'stroke-primary'

function Figure({
  s,
  motion,
  active,
}: {
  s: Skeleton
  motion: ResolvedMotion
  active: Set<string>
}) {
  const front = motion.view === 'front'
  const limb = (k: LimbKey) => {
    const c = s[k]
    const [o, m, e] = c.points
    const w = k.startsWith('arm') ? 6.5 : 7.5
    return (
      <g key={k} opacity={!front && k.endsWith('B') ? 0.4 : 1}>
        <Seg a={o} b={m} w={w} on={active.has(`${k}.0`)} />
        <Seg a={m} b={e} w={w - 0.5} on={active.has(`${k}.1`)} />
        {'toe' in c && <Seg a={e} b={c.toe} w={4.5} />}
      </g>
    )
  }
  const torsoOn = active.has('torso')
  return (
    <g>
      <ToolLines s={s} motion={motion} behind />
      {limb('armB')}
      {limb('legB')}
      {front ? (
        <path
          d={`M${s.armB.points[0].join(' ')} L${s.arm.points[0].join(' ')} L${s.leg.points[0].join(' ')} L${s.legB.points[0].join(' ')}Z`}
          className={cn(torsoOn ? 'fill-primary stroke-primary' : 'fill-muted-foreground', BODY)}
          strokeWidth={7}
        />
      ) : (
        <Seg a={s.hip} b={s.shoulder} w={11} on={torsoOn} />
      )}
      <circle cx={s.head[0]} cy={s.head[1]} r={8} className="fill-muted-foreground" />
      {limb('leg')}
      {limb('arm')}
      <ToolLines s={s} motion={motion} />
    </g>
  )
}

function Seg({ a, b, w, on }: { a: Vec; b: Vec; w: number; on?: boolean }) {
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={w} className={on ? ON : BODY} />
}

function contact(s: Skeleton, at: Contact, far: boolean): Vec {
  const arm = far ? s.armB : s.arm
  const leg = far ? s.legB : s.leg
  switch (at) {
    case 'hand':
      return arm.points[2]
    case 'elbow':
      return arm.points[1]
    case 'shoulder':
      return arm.points[0]
    case 'ankle':
      return leg.points[2]
    case 'knee':
      return leg.points[1]
    case 'hip':
      return leg.points[0]
    case 'foot':
      return [(leg.points[2][0] + leg.toe[0]) / 2, (leg.points[2][1] + leg.toe[1]) / 2]
  }
}

/** Cables, bandas y palancas van detrás del cuerpo; pesas y apoyos, delante */
function ToolLines({
  s,
  motion,
  behind,
}: {
  s: Skeleton
  motion: ResolvedMotion
  behind?: boolean
}) {
  const { tool } = motion
  const front = motion.view === 'front'
  const sides = front && !tool.single ? [false, true] : [false]
  const line = new Set<ToolKind>(['cable', 'band', 'lever'])
  if (Boolean(behind) !== line.has(tool.kind)) return null

  // Banda entre las dos piernas (caminata lateral)
  if (tool.kind === 'band' && front && !tool.anchor) {
    const [a, b] = [contact(s, tool.at, false), contact(s, tool.at, true)]
    return <Seg2 a={a} b={b} className="stroke-highlight" w={2.5} />
  }

  return (
    <>
      {sides.map((far) => {
        const p = contact(s, tool.at, far)
        const anchor: Vec | undefined =
          tool.anchor && (far ? [2 * s.hip[0] - tool.anchor[0], tool.anchor[1]] : tool.anchor)
        const key = String(far)
        switch (tool.kind) {
          case 'cable':
            return (
              anchor && (
                <g key={key}>
                  <Seg2 a={anchor} b={p} className="stroke-muted-foreground/70" w={1.3} />
                  <circle
                    cx={anchor[0]}
                    cy={anchor[1]}
                    r={3.5}
                    className="fill-card stroke-muted-foreground"
                    strokeWidth={1.5}
                  />
                </g>
              )
            )
          case 'band':
            return (
              anchor && <Seg2 key={key} a={anchor} b={p} className="stroke-highlight" w={2.5} />
            )
          case 'lever':
            return (
              anchor && (
                <g key={key}>
                  <Seg2 a={anchor} b={p} className="stroke-border" w={5} />
                  <circle cx={anchor[0]} cy={anchor[1]} r={3} className="fill-border" />
                </g>
              )
            )
          case 'barbell':
            return (
              <g key={key}>
                <circle
                  cx={p[0]}
                  cy={p[1]}
                  r={11}
                  className="fill-card stroke-muted-foreground"
                  strokeWidth={3}
                />
                <circle cx={p[0]} cy={p[1]} r={2.5} className="fill-muted-foreground" />
              </g>
            )
          case 'dumbbell':
            return front ? (
              <rect
                key={key}
                x={p[0] - 2.5}
                y={p[1] - 7}
                width={5}
                height={14}
                rx={1.5}
                className="fill-muted-foreground stroke-card"
                strokeWidth={1.5}
              />
            ) : (
              <circle
                key={key}
                cx={p[0]}
                cy={p[1]}
                r={5.5}
                className="fill-muted-foreground stroke-card"
                strokeWidth={1.5}
              />
            )
          case 'kettlebell':
            return (
              <circle
                key={key}
                cx={p[0]}
                cy={p[1] + 7}
                r={7}
                className="fill-muted-foreground stroke-card"
                strokeWidth={1.5}
              />
            )
          case 'pad':
            return <circle key={key} cx={p[0]} cy={p[1]} r={6} className="fill-border" />
          case 'plate': {
            const h = polar(15, tool.angle ?? 90)
            return (
              <Seg2
                key={key}
                a={[p[0] - h[0], p[1] - h[1]]}
                b={[p[0] + h[0], p[1] + h[1]]}
                className="stroke-border"
                w={5}
              />
            )
          }
          default:
            return null
        }
      })}
    </>
  )
}

function Seg2({ a, b, w, className }: { a: Vec; b: Vec; w: number; className: string }) {
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={w} className={className} />
}
