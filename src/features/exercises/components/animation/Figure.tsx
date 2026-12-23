import type { ResolvedMotion } from '../../data/motions'
import type { Skeleton, Vec } from '../../domain/skeleton'
import { ToolShape } from './ToolShape'

type LimbKey = 'arm' | 'armB' | 'leg' | 'legB'

const REST = 'var(--muted-foreground)'
/** Radios de cada segmento: [origen, articulación, extremo] */
const ARM = [4.2, 3.4, 2.4] as const
const LEG = [5.6, 4.2, 2.8] as const

/** Cuerpo con volumen en una pose, con su equipo por detrás y por delante */
export function Figure({
  s,
  motion,
  active,
  effort,
}: {
  s: Skeleton
  motion: ResolvedMotion
  active: Set<string>
  /** 0..1: qué tan encendidos van los segmentos que trabajan */
  effort: number
}) {
  const front = motion.view === 'front'
  const on = `color-mix(in oklab, var(--primary) ${Math.round(55 + 45 * effort)}%, ${REST})`
  const fill = (key: string) => (active.has(key) ? on : REST)

  const limb = (k: LimbKey) => {
    const c = s[k]
    const [o, m, e] = c.points
    const [r0, r1, r2] = k.startsWith('arm') ? ARM : LEG
    return (
      <g key={k} opacity={!front && k.endsWith('B') ? 0.4 : 1}>
        {'toe' in c && <Segment a={e} b={c.toe} ra={2.6} rb={1.9} fill={REST} />}
        <Segment a={m} b={e} ra={r1} rb={r2} fill={fill(`${k}.1`)} />
        <Segment a={o} b={m} ra={r0} rb={r1} fill={fill(`${k}.0`)} />
        {!('toe' in c) && <circle cx={e[0]} cy={e[1]} r={2.9} fill={REST} />}
      </g>
    )
  }

  return (
    // El borde del color del fondo separa las piezas, igual que en el mapa muscular
    <g className="stroke-(--surface)" strokeWidth={1.2}>
      <ToolShape s={s} motion={motion} behind />
      {limb('armB')}
      {limb('legB')}
      <Segment a={s.shoulder} b={s.head} ra={2.8} rb={2.8} fill={REST} />
      {front ? (
        <path
          d={`M${[s.armB, s.arm, s.leg, s.legB].map((c) => c.points[0].join(' ')).join('L')}Z`}
          style={{ fill: fill('torso'), stroke: fill('torso') }}
          strokeWidth={7}
        />
      ) : (
        <Segment a={s.shoulder} b={s.hip} ra={7} rb={5.8} fill={fill('torso')} />
      )}
      <circle cx={s.head[0]} cy={s.head[1]} r={7.8} fill={REST} />
      {limb('leg')}
      {limb('arm')}
      <ToolShape s={s} motion={motion} />
    </g>
  )
}

/** Segmento que se afina: dos círculos de distinto radio unidos por sus bordes */
function Segment({ a, b, ra, rb, fill }: { a: Vec; b: Vec; ra: number; rb: number; fill: string }) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const [nx, ny] = [(b[1] - a[1]) / len, (a[0] - b[0]) / len]
  const p = (o: Vec, r: number) => `${o[0] + nx * r} ${o[1] + ny * r}`
  return (
    <path
      d={`M${p(a, ra)}L${p(b, rb)}A${rb} ${rb} 0 0 1 ${p(b, -rb)}L${p(a, -ra)}A${ra} ${ra} 0 0 1 ${p(a, ra)}Z`}
      style={{ fill }}
    />
  )
}
