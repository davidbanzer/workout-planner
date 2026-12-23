import { memo } from 'react'
import {
  faces,
  outline,
  paintOrder,
  projector,
  ring,
  toCamera,
  type Camera,
  type Part,
  type Point,
  type Prim,
  type Project,
  type Tone,
} from '../../domain/scene'
import type { Vec } from '../../domain/skeleton'

const mix = (color: string, pct: number) => `color-mix(in oklab, ${color} ${pct}%, var(--surface))`
const GRAY = 'var(--muted-foreground)'
/** Color de cada material: [cara de arriba, lateral, frontal] */
const TONES: Record<Tone, readonly [string, string, string]> = {
  body: [GRAY, GRAY, GRAY],
  face: [mix(GRAY, 66), mix(GRAY, 66), mix(GRAY, 66)],
  frame: [mix(GRAY, 48), mix(GRAY, 38), mix(GRAY, 30)],
  pad: [mix(GRAY, 36), mix(GRAY, 26), mix(GRAY, 20)],
  weight: [
    mix('var(--foreground)', 88),
    mix('var(--foreground)', 74),
    mix('var(--foreground)', 62),
  ],
  touch: ['var(--highlight)', mix('var(--highlight)', 84), mix('var(--highlight)', 70)],
  cable: [mix(GRAY, 80), mix(GRAY, 80), mix(GRAY, 80)],
}

const d = (pts: readonly Point[]) =>
  `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`

/** Piezas ya posadas, vistas desde una cámara. El borde del color del fondo las separa entre sí */
export const Scene = memo(function Scene({
  prims,
  camera,
  primary,
  secondary,
  effort,
}: {
  prims: Prim[]
  camera: Camera
  primary: Set<Part>
  secondary: Set<Part>
  /** 0..1: qué tan encendidas van las partes que trabajan */
  effort: number
}) {
  const project = projector(camera)
  const lit = (pct: number) => `color-mix(in oklab, var(--primary) ${Math.round(pct)}%, ${GRAY})`
  const strong = lit(60 + 40 * effort)
  const soft = lit(25 + 15 * effort)
  return paintOrder(prims, camera).map((p, i) => {
    const color =
      p.part && primary.has(p.part) ? strong : p.part && secondary.has(p.part) ? soft : undefined
    return <Piece key={i} p={p} project={project} camera={camera} color={color} />
  })
})

function Piece({
  p,
  project,
  camera,
  color,
}: {
  p: Prim
  project: Project
  camera: Camera
  color?: string
}) {
  const tone = TONES[p.tone]
  const fill = color ?? tone[1]
  switch (p.kind) {
    case 'rod':
      return (
        <path
          d={capsule(project(p.a), project(p.b), p.ra, p.rb)}
          className={p.tone === 'cable' || p.tone === 'face' ? undefined : 'stroke-(--surface)'}
          strokeWidth={1.1}
          style={{ fill }}
        />
      )
    case 'hull': {
      const path = d(outline(p.pts.map(project)))
      return (
        <>
          <path d={path} className="stroke-(--surface)" strokeWidth={p.r * 2 + 1.1} />
          <path d={path} strokeWidth={p.r * 2} style={{ fill, stroke: fill }} />
        </>
      )
    }
    case 'box': {
      const cam = toCamera(camera)
      return faces(p.c, p.half)
        .filter((f) => f.n[0] * cam[0] + f.n[1] * cam[1] + f.n[2] * cam[2] > 1e-6)
        .map((f, i) => {
          const at = (a: number, b: number): Point =>
            project([0, 1, 2].map((k) => f.at[k]! + f.u[k]! * a + f.v[k]! * b) as unknown as Vec)
          const shade = tone[f.axis === 1 ? 0 : f.axis === 2 ? 1 : 2]
          return (
            <path
              key={i}
              d={d([at(1, 1), at(1, -1), at(-1, -1), at(-1, 1)])}
              strokeWidth={0.8}
              style={{ fill: shade, stroke: shade }}
            />
          )
        })
    }
    case 'disc': {
      const s = Math.sign(Math.cos((camera.yaw * Math.PI) / 180)) || 1
      const at = (z: number): Vec => [p.c[0], p.c[1], p.c[2] + z * p.w]
      const face = ring(at(s), p.r).map(project)
      return (
        <>
          <path
            d={d(outline([...face, ...ring(at(-s), p.r).map(project)]))}
            className="stroke-(--surface)"
            strokeWidth={1.1}
            style={{ fill: tone[2] }}
          />
          <path d={d(face)} style={{ fill: tone[1] }} />
          <path d={d(ring(at(s), p.r * 0.3, 12).map(project))} style={{ fill: tone[2] }} />
        </>
      )
    }
  }
}

/** Dos círculos de distinto radio unidos por sus tangentes */
function capsule(a: Point, b: Point, ra: number, rb: number) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const len = Math.hypot(dx, dy)
  if (len <= Math.abs(ra - rb) + 0.05) {
    const [c, r] = ra > rb ? [a, ra] : [b, rb]
    return `M${c[0] - r} ${c[1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
  }
  const sin = (ra - rb) / len
  const cos = Math.sqrt(1 - sin * sin)
  const [ux, uy] = [dx / len, dy / len]
  const p = (o: Point, r: number, s: number) =>
    `${(o[0] + r * (ux * sin + uy * cos * s)).toFixed(2)} ${(o[1] + r * (uy * sin - ux * cos * s)).toFixed(2)}`
  const big = (r: number, outer: boolean) => `A${r} ${r} 0 ${outer ? 1 : 0} 1 `
  return `M${p(a, ra, 1)}L${p(b, rb, 1)}${big(rb, rb > ra)}${p(b, rb, -1)}L${p(a, ra, -1)}${big(ra, ra >= rb)}${p(a, ra, 1)}Z`
}
