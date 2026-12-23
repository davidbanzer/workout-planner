/**
 * Figura en 3D armada con cinemática directa e inversa.
 * Ejes: x = adelante (hacia donde mira de pie), y = arriba (piso en 0), z = hacia su derecha.
 * Ángulos en grados, en el plano x-y: 0 = adelante, 90 = arriba, -90 = abajo.
 */
export type Vec = readonly [number, number, number]

/**
 * Un miembro se define de una de tres formas. En todas, z positivo es hacia afuera del cuerpo,
 * así el lado izquierdo se arma espejando el derecho.
 * - Ángulos [proximal, distal, apertura proximal, apertura distal]: para arcos.
 * - `to`: punto del espacio al que llega la mano o el tobillo.
 * - `rel`: igual, pero medido desde el pecho [adelante, arriba, afuera].
 * `pole` es hacia dónde apunta el codo o la rodilla.
 */
export type Limb =
  | readonly [number, number, number, number]
  | { readonly to: Vec; readonly pole: Vec }
  | { readonly rel: Vec; readonly pole: Vec }

export interface Pose {
  hip: Vec
  /** Ángulo de la columna; si `chest` falta, va recta */
  torso: number
  chest?: number
  head?: number
  /** Giro de hombros y de cadera sobre la columna */
  twist?: number
  hipTwist?: number
  arm: Limb
  /** Lado izquierdo; si falta, espejo del derecho */
  armB?: Limb
  leg: Limb
  legB?: Limb
  /** Ángulo del pie; por defecto plano si el pie está apoyado, si no perpendicular a la pierna */
  foot?: number
  footB?: number
}

export const SEG = {
  waist: 17,
  chest: 23,
  neck: 13,
  upper: 26,
  fore: 24,
  thigh: 33,
  shin: 31,
  foot: 12,
  shoulder: 13,
  hip: 7,
}

const rad = (d: number) => (d * Math.PI) / 180
export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const len = (a: Vec) => Math.hypot(a[0], a[1], a[2])
export const mid = (a: Vec, b: Vec): Vec => scale(add(a, b), 0.5)
const unit = (a: Vec): Vec => scale(a, 1 / (len(a) || 1))
const flip = (a: Vec, side: number): Vec => [a[0], a[1], a[2] * side]
/** Dirección de un ángulo en el plano x-y, abierta `out` grados hacia z */
export const dir = (angle: number, out = 0): Vec => [
  Math.cos(rad(out)) * Math.cos(rad(angle)),
  Math.cos(rad(out)) * Math.sin(rad(angle)),
  Math.sin(rad(out)),
]

export interface Chain {
  /** Origen (hombro o cadera), articulación media y extremo */
  points: [Vec, Vec, Vec]
}

/** Ejes propios del pecho o de la cadera */
export interface Frame {
  origin: Vec
  forward: Vec
  up: Vec
  right: Vec
}

export interface Skeleton {
  hip: Frame
  waist: Vec
  chest: Frame
  head: Vec
  nose: Vec
  arm: Chain
  armB: Chain
  leg: Chain & { toe: Vec }
  legB: Chain & { toe: Vec }
}

export const inFrame = (f: Frame, [x, y, z]: Vec): Vec =>
  add(add(add(f.origin, scale(f.forward, x)), scale(f.up, y)), scale(f.right, z))

function frame(origin: Vec, angle: number, twist: number): Frame {
  const up = dir(angle)
  const fwd = dir(angle - 90)
  const [c, s] = [Math.cos(rad(twist)), Math.sin(rad(twist))]
  return {
    origin,
    up,
    forward: add(scale(fwd, c), [0, 0, -s]),
    right: add(scale(fwd, s), [0, 0, c]),
  }
}

/** Dos segmentos que llegan a `to` doblando hacia `pole`; si no alcanza, se estira hacia el punto */
export function reach(origin: Vec, to: Vec, pole: Vec, l1: number, l2: number): Chain {
  const line = sub(to, origin)
  const d = Math.min(Math.max(len(line), Math.abs(l1 - l2) + 0.01), l1 + l2)
  const u = unit(line)
  const side = unit(sub(pole, scale(u, dot(pole, u))))
  const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
  const sin = Math.sqrt(Math.max(0, 1 - cos * cos))
  const joint = add(origin, add(scale(u, l1 * cos), scale(side, l1 * sin)))
  return { points: [origin, joint, add(origin, scale(u, d))] }
}

function chain(origin: Vec, l: Limb, side: number, l1: number, l2: number, chest: Frame): Chain {
  if ('to' in l) return reach(origin, flip(l.to, side), flip(l.pole, side), l1, l2)
  if ('rel' in l) {
    const pole = sub(inFrame(chest, flip(l.pole, side)), chest.origin)
    return reach(origin, inFrame(chest, flip(l.rel, side)), pole, l1, l2)
  }
  const joint = add(origin, scale(dir(l[0], l[2] * side), l1))
  return { points: [origin, joint, add(joint, scale(dir(l[1], l[3] * side), l2))] }
}

export function solve(p: Pose): Skeleton {
  const hip = frame(p.hip, p.torso, p.hipTwist ?? 0)
  const waist = add(p.hip, scale(hip.up, SEG.waist))
  const up = dir(p.chest ?? p.torso)
  const chest = frame(add(waist, scale(up, SEG.chest)), p.chest ?? p.torso, p.twist ?? 0)
  const headDir = dir(p.head ?? p.chest ?? p.torso)
  const head = add(chest.origin, scale(headDir, SEG.neck))
  const nose = frame(head, p.head ?? p.chest ?? p.torso, p.twist ?? 0).forward

  const arm = (l: Limb, side: number) =>
    chain(inFrame(chest, [0, 0, SEG.shoulder * side]), l, side, SEG.upper, SEG.fore, chest)
  const leg = (l: Limb, side: number, foot?: number) => {
    const c = chain(inFrame(hip, [0, 0, SEG.hip * side]), l, side, SEG.thigh, SEG.shin, chest)
    const shin = sub(c.points[2], c.points[1])
    const angle = foot ?? ('to' in l ? 0 : (Math.atan2(shin[1], shin[0]) * 180) / Math.PI + 90)
    // De costado el pie apunta a donde mira la cadera; si no, apenas hacia afuera
    const toe = p.hipTwist ? hip.forward : dir(angle, 10 * side)
    return { ...c, toe: add(c.points[2], scale(toe, SEG.foot)) }
  }
  return {
    hip,
    waist,
    chest,
    head,
    nose,
    arm: arm(p.arm, 1),
    armB: arm(p.armB ?? p.arm, -1),
    leg: leg(p.leg, 1, p.foot),
    legB: leg(p.legB ?? p.leg, -1, p.legB ? p.footB : p.foot),
  }
}

type Tree = number | undefined | readonly Tree[] | { readonly [k: string]: Tree }

/** Interpola todos los números de dos poses con la misma forma */
function lerpTree(a: Tree, b: Tree, t: number): Tree {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t
  if (typeof a !== 'object' || typeof b !== 'object') return a ?? b
  if (Array.isArray(a)) return a.map((x: Tree, i) => lerpTree(x, (b as Tree[])[i], t))
  const [x, y] = [a, b] as { [k: string]: Tree }[]
  return Object.fromEntries(Object.keys({ ...x, ...y }).map((k) => [k, lerpTree(x![k], y![k], t)]))
}

/** Pose intermedia; los apoyos fijos siguen fijos porque se interpola el objetivo, no el ángulo */
export const lerpPose = (a: Pose, b: Pose, t: number) =>
  lerpTree(a as unknown as Tree, b as unknown as Tree, t) as unknown as Pose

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
