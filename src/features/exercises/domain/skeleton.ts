/**
 * Figura de perfil (mira a la derecha) o de frente, armada con cinemática directa e inversa.
 * Ángulos en grados, sentido matemático: 0 = derecha, 90 = arriba, -90 = abajo.
 * Coordenadas en el espacio del SVG (y crece hacia abajo).
 */
export type Vec = readonly [number, number]
/** Un miembro: ángulos absolutos [proximal, distal] o un punto fijo al que llega (manos o pies apoyados) */
export type Limb = readonly [number, number] | { readonly to: Vec; readonly bend: 1 | -1 }

export interface Pose {
  hip: Vec
  torso: number
  head?: number
  /** Brazo cercano (de frente: el de la derecha de la pantalla) */
  arm: Limb
  /** Brazo lejano; si falta, igual al cercano (de frente: espejado) */
  armB?: Limb
  leg: Limb
  legB?: Limb
  /** Ángulo del pie; por defecto plano si el pie está apoyado, si no perpendicular a la pierna */
  foot?: number
  footB?: number
}

export type View = 'side' | 'front'

export const SEG = { torso: 40, upper: 22, fore: 20, thigh: 33, shin: 31, foot: 9, neck: 13 }
/** Mitad del ancho de hombros y de cadera en vista de frente */
const HALF = { shoulder: 11, hip: 6 }

const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI
export const polar = (len: number, d: number): Vec => [
  len * Math.cos(rad(d)),
  -len * Math.sin(rad(d)),
]
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]]
const angleOf = (from: Vec, to: Vec) => deg(Math.atan2(-(to[1] - from[1]), to[0] - from[0]))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

type IK = { readonly to: Vec; readonly bend: 1 | -1 }
type Angles = readonly [number, number]
const isIK = (l: Limb): l is IK => 'to' in l

/** Resuelve un miembro de dos segmentos: devuelve los ángulos [proximal, distal] */
export function solveLimb(origin: Vec, limb: Limb, l1: number, l2: number): [number, number] {
  if (!isIK(limb)) return [(limb as Angles)[0], (limb as Angles)[1]]
  const d = Math.max(
    1e-3,
    Math.min(Math.hypot(limb.to[0] - origin[0], limb.to[1] - origin[1]), l1 + l2),
  )
  const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
  const upper =
    angleOf(origin, limb.to) + limb.bend * deg(Math.acos(Math.min(1, Math.max(-1, cos))))
  const mid = add(origin, polar(l1, upper))
  return [upper, angleOf(mid, limb.to)]
}

const mirrorLimb = (l: Limb, cx: number): Limb =>
  isIK(l)
    ? { to: [2 * cx - l.to[0], l.to[1]], bend: l.bend === 1 ? -1 : 1 }
    : [180 - (l as Angles)[0], 180 - (l as Angles)[1]]

export interface Chain {
  /** Origen (hombro o cadera), articulación media y extremo */
  points: [Vec, Vec, Vec]
  angles: [number, number]
}

export interface Skeleton {
  hip: Vec
  shoulder: Vec
  head: Vec
  torso: number
  arm: Chain
  armB: Chain
  leg: Chain & { toe: Vec }
  legB: Chain & { toe: Vec }
}

function chain(origin: Vec, limb: Limb, l1: number, l2: number): Chain {
  const angles = solveLimb(origin, limb, l1, l2)
  const mid = add(origin, polar(l1, angles[0]))
  return { points: [origin, mid, add(mid, polar(l2, angles[1]))], angles }
}

function legChain(origin: Vec, limb: Limb, foot: number | undefined) {
  const c = chain(origin, limb, SEG.thigh, SEG.shin)
  const f = foot ?? (isIK(limb) ? 0 : c.angles[1] + 90)
  return { ...c, toe: add(c.points[2], polar(SEG.foot, f)) }
}

export function solve(p: Pose, view: View = 'side'): Skeleton {
  const shoulder = add(p.hip, polar(SEG.torso, p.torso))
  const head = add(shoulder, polar(SEG.neck, p.head ?? p.torso))
  const front = view === 'front'
  const off = (v: Vec, dx: number): Vec => [v[0] + dx, v[1]]
  const cx = p.hip[0]
  const armB = p.armB ?? (front ? mirrorLimb(p.arm, cx) : p.arm)
  const legB = p.legB ?? (front ? mirrorLimb(p.leg, cx) : p.leg)
  const footB = p.footB ?? (front ? undefined : p.foot)
  return {
    hip: p.hip,
    shoulder,
    head,
    torso: p.torso,
    arm: chain(front ? off(shoulder, HALF.shoulder) : shoulder, p.arm, SEG.upper, SEG.fore),
    armB: chain(front ? off(shoulder, -HALF.shoulder) : shoulder, armB, SEG.upper, SEG.fore),
    leg: legChain(front ? off(p.hip, HALF.hip) : p.hip, p.leg, front ? -15 : p.foot),
    legB: legChain(front ? off(p.hip, -HALF.hip) : p.hip, legB, front ? 195 : footB),
  }
}

export type Contact = 'hand' | 'elbow' | 'ankle' | 'knee' | 'hip' | 'shoulder' | 'foot'

/** Punto del cuerpo que toca el equipo */
export function contact(s: Skeleton, at: Contact, far: boolean): Vec {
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

function lerpLimb(a: Limb, b: Limb, t: number): Limb {
  if (isIK(a) && isIK(b))
    return { to: [lerp(a.to[0], b.to[0], t), lerp(a.to[1], b.to[1], t)], bend: a.bend }
  if (!isIK(a) && !isIK(b)) {
    const [x, y] = [a as Angles, b as Angles]
    return [lerp(x[0], y[0], t), lerp(x[1], y[1], t)]
  }
  throw new Error('Un miembro debe definirse igual en las dos poses')
}

const lerpOpt = <T>(a: T | undefined, b: T | undefined, f: (a: T, b: T) => T) =>
  a === undefined || b === undefined ? (a ?? b) : f(a, b)

/** Pose intermedia; los apoyos fijos siguen fijos porque se interpola el objetivo, no el ángulo */
export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const n = (x: number, y: number) => lerp(x, y, t)
  return {
    hip: [n(a.hip[0], b.hip[0]), n(a.hip[1], b.hip[1])],
    torso: n(a.torso, b.torso),
    head: n(a.head ?? a.torso, b.head ?? b.torso),
    arm: lerpLimb(a.arm, b.arm, t),
    armB: lerpOpt(a.armB, b.armB, (x, y) => lerpLimb(x, y, t)),
    leg: lerpLimb(a.leg, b.leg, t),
    legB: lerpOpt(a.legB, b.legB, (x, y) => lerpLimb(x, y, t)),
    foot: lerpOpt(a.foot, b.foot, n),
    footB: lerpOpt(a.footB, b.footB, n),
  }
}

/** Avance del ciclo: va, se queda un momento arriba, vuelve y descansa abajo (0..1..0) */
export function cycle(x: number): number {
  const p = x - Math.floor(x)
  // Mínima sacudida: arranca y frena suave, como un movimiento humano controlado
  const ease = (u: number) => u * u * u * (10 + u * (6 * u - 15))
  if (p < 0.4) return ease(p / 0.4)
  if (p < 0.5) return 1
  if (p < 0.9) return 1 - ease((p - 0.5) / 0.4)
  return 0
}
