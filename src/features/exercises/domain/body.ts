import type { Part, Prim } from './scene'
import { add, inFrame, scale, type Chain, type Skeleton, type Vec } from './skeleton'
import type { Muscle } from './types'

const PARTS: Record<Muscle, Part[]> = {
  chest: ['chest'],
  front_delts: ['shoulder'],
  side_delts: ['shoulder'],
  rear_delts: ['shoulder'],
  traps: ['chest'],
  upper_back: ['chest'],
  lats: ['chest'],
  lower_back: ['waist'],
  biceps: ['upper'],
  triceps: ['upper'],
  forearms: ['fore'],
  abs: ['waist'],
  obliques: ['waist'],
  glutes: ['hip'],
  abductors: ['hip', 'thigh'],
  adductors: ['thigh'],
  quads: ['thigh'],
  hamstrings: ['thigh'],
  calves: ['shin'],
}

export const partsOf = (muscles: readonly Muscle[]) => new Set(muscles.flatMap((m) => PARTS[m]))

const rod = (a: Vec, b: Vec, ra: number, rb: number, part?: Part): Prim => ({
  kind: 'rod',
  tone: 'body',
  a,
  b,
  ra,
  rb,
  part,
})
const ball = (at: Vec, r: number, part?: Part) => rod(at, at, r, r, part)

const arm = ({ points: [o, m, e] }: Chain) => [
  ball(o, 5.2, 'shoulder'),
  rod(o, m, 4.3, 3.5, 'upper'),
  rod(m, e, 3.5, 2.5, 'fore'),
  ball(e, 3.1),
]
const leg = ({ points: [o, m, e], toe }: Skeleton['leg']) => [
  rod(o, m, 6, 4.4, 'thigh'),
  rod(m, e, 4.4, 2.8, 'shin'),
  rod(e, toe, 2.8, 2, undefined),
]

/** Cuerpo con volumen a partir del esqueleto */
export function body(s: Skeleton): Prim[] {
  const side = (z: number) => inFrame({ ...s.chest, origin: s.waist }, [0, 0, z])
  return [
    ball(s.head, 7.8),
    // La cara marca hacia dónde mira
    { ...ball(add(s.head, scale(s.nose, 3.9)), 4.7), tone: 'face' },
    rod(s.chest.origin, s.head, 3, 3),
    {
      kind: 'hull',
      tone: 'body',
      part: 'chest',
      pts: [inFrame(s.chest, [0, -1, 9]), inFrame(s.chest, [0, -1, -9]), side(-4.5), side(4.5)],
      r: 5.4,
    },
    {
      kind: 'hull',
      tone: 'body',
      part: 'waist',
      pts: [side(4.5), side(-4.5), inFrame(s.hip, [0, 3, -4]), inFrame(s.hip, [0, 3, 4])],
      r: 5.2,
    },
    { kind: 'hull', tone: 'body', part: 'hip', pts: [s.leg.points[0], s.legB.points[0]], r: 6.4 },
    ...arm(s.arm),
    ...arm(s.armB),
    ...leg(s.leg),
    ...leg(s.legB),
  ]
}
