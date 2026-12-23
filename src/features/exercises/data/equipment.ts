import type { Prim, Tone } from '../domain/scene'
import {
  add,
  dir,
  inFrame,
  mid,
  scale,
  sub,
  type Frame,
  type Skeleton,
  type Vec,
} from '../domain/skeleton'

/** Caja centrada en `c` de [largo, alto, ancho], inclinada `tilt` grados */
export const box = (c: Vec, [l, h, w]: Vec, tone: Tone = 'frame', tilt = 0): Prim => ({
  kind: 'box',
  tone,
  c,
  half: [scale(dir(tilt), l / 2), scale(dir(tilt + 90), h / 2), [0, 0, w / 2]],
})
export const bar = (a: Vec, b: Vec, r = 1.7, tone: Tone = 'frame'): Prim => ({
  kind: 'rod',
  tone,
  a,
  b,
  ra: r,
  rb: r,
})
const disc = (c: Vec, r: number, w = 2, tone: Tone = 'weight'): Prim => ({
  kind: 'disc',
  tone,
  c,
  r,
  w,
})
/** Repite una pieza en los dos lados del cuerpo */
export const both = (f: (z: 1 | -1) => Prim[]) => [...f(1), ...f(-1)]

export const cable = (...points: Vec[]) =>
  points.slice(1).map((p, i) => bar(points[i]!, p, 0.65, 'cable'))
/** Agarre, rodillo o almohadilla: en naranja, es lo que tocas de la máquina */
export const grip = (c: Vec, half: Vec, r = 2.2) => bar(sub(c, half), add(c, half), r, 'touch')
export const roller = (c: Vec, half = 11) => grip(c, [0, 0, half], 3.6)

export const hands = (s: Skeleton) => mid(s.arm.points[2], s.armB.points[2])

export const barbell = (c: Vec, half = 46, r = 13): Prim[] => [
  bar([c[0], c[1], c[2] - half], [c[0], c[1], c[2] + half], 1.3, 'weight'),
  ...both((z) => [disc([c[0], c[1], c[2] + z * (half - 5)], r)]),
]

/** Mancuerna con el mango a lo largo de `axis` */
export const dumbbell = (c: Vec, axis: Vec): Prim[] => [
  bar(sub(c, scale(axis, 5)), add(c, scale(axis, 5)), 1.3, 'weight'),
  ...[1, -1].map((k) =>
    bar(add(c, scale(axis, 5.5 * k)), add(c, scale(axis, 8.5 * k)), 4.2, 'weight'),
  ),
]
export const dumbbells = (s: Skeleton, axis: Vec) => [
  ...dumbbell(s.arm.points[2], axis),
  ...dumbbell(s.armB.points[2], axis),
]

export const kettlebell = (c: Vec): Prim[] => [
  bar(add(c, [0, -11, 0]), add(c, [0, -11, 0]), 7.5, 'weight'),
  ...both((z) => [bar(add(c, [0, 0, z * 4]), add(c, [0, -6, z * 4.5]), 1.2, 'weight')]),
  bar(add(c, [0, 0, -4]), add(c, [0, 0, 4]), 1.2, 'weight'),
]

/** Columna con la pila de pesas, que sube con el movimiento */
export const stack = (x: number, z: number, lift: number, h = 96): Prim[] => [
  box([x, 2, z], [16, 4, 22]),
  ...both((s) => [bar([x, 4, z + s * 9], [x, h, z + s * 9], 1.6)]),
  box([x, h, z], [8, 4, 22]),
  box([x, 14, z], [5, 20, 14], 'pad'),
  box([x, 30 + lift, z], [5, 10, 14], 'weight'),
]
/** Torre de polea: la pila más el carro con la roldana a la altura `y` */
export const tower = (x: number, z: number, y: number, lift: number, h = 132): Prim[] => [
  ...stack(x, z, lift, h),
  box([x, y, z], [6, 7, 22]),
]

/** Asiento con patas; `hip` es donde va la cadera */
export const seat = (hip: Vec, length = 32): Prim[] => {
  const top = hip[1] - 6.5
  return [
    box([hip[0] + 7, top - 2.5, hip[2]], [length, 5, 24], 'pad'),
    box([hip[0] + 6, (top - 5) / 2, hip[2]], [5, top - 5, 7]),
    box([hip[0] + 6, 1.5, hip[2]], [30, 3, 22]),
  ]
}
/** Respaldo paralelo a la columna, apoyado en la espalda */
export const backrest = (s: Skeleton, length = 44, width = 22) =>
  box(inFrame(s.hip, [-8.6, 23, 0]), [5, length, width], 'pad', angleOf(s.hip) - 90)
export const angleOf = (f: Frame) => (Math.atan2(f.up[1], f.up[0]) * 180) / Math.PI

/** Banco plano de x0 a x1 */
export const bench = (x0: number, x1: number, top: number, width = 20): Prim[] => [
  box([(x0 + x1) / 2, top - 2.5, 0], [x1 - x0, 5, width], 'pad'),
  ...[x0 + 6, x1 - 6].map((x) => box([x, (top - 5) / 2, 0], [4, top - 5, width - 4])),
]
export const mat = (x0: number, x1: number, width = 40) =>
  box([(x0 + x1) / 2, 0.6, 0], [x1 - x0, 1.2, width], 'pad')

/** Barra fija entre dos postes */
export const pullUpBar = (y: number, half = 42): Prim[] => [
  ...both((z) => [bar([0, 0, z * half], [0, y, z * half], 2), box([0, 1.5, z * half], [34, 3, 5])]),
  bar([0, y, -half], [0, y, half], 1.8, 'touch'),
]
