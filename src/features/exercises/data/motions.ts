import type { Camera, Prim } from '../domain/scene'
import {
  add,
  dir,
  inFrame,
  mid,
  scale,
  sub,
  type Limb,
  type Pose,
  type Skeleton,
  type Vec,
} from '../domain/skeleton'
import {
  angleOf,
  backrest,
  bar,
  barbell,
  bench,
  both,
  box,
  cable,
  dumbbell,
  dumbbells,
  grip,
  hands,
  kettlebell,
  mat,
  pullUpBar,
  roller,
  seat,
  stack,
  tower,
} from './equipment'

export interface Motion {
  /** Posición de inicio y final del movimiento */
  a: Pose
  b: Pose
  /** El ángulo desde el que mejor se entiende */
  camera: Camera
  /** Máquina, banco y pesas para la pose dada; t va de 0 a 1 */
  gear?: (s: Skeleton, t: number) => Prim[]
}

const cam = (yaw: number, pitch = 14): Camera => ({ yaw, pitch })
const X: Vec = [1, 0, 0]
const Z: Vec = [0, 0, 1]

/** Pie apoyado; la rodilla apunta adelante y apenas afuera */
const foot = (x: number, z = 9, y = 4): Limb => ({ to: [x, y, z], pole: [1, 0.2, 0.2] })
const kneeUp = (x: number, z = 9, y = 4): Limb => ({ to: [x, y, z], pole: [0.4, 1, 0.1] })
const kneeDown = (x: number, y: number, z = 8): Limb => ({ to: [x, y, z], pole: [0.4, -1, 0] })
const HANG: Limb = [-90, -88, 5, 0]
const SIT: Limb = [0, -90, 5, 0]

const handR = (s: Skeleton) => s.arm.points[2]
const handL = (s: Skeleton) => s.armB.points[2]
const ankleR = (s: Skeleton) => s.leg.points[2]
const eachHand = (s: Skeleton, f: (hand: Vec, z: 1 | -1) => Prim[]) => [
  ...f(handR(s), 1),
  ...f(handL(s), -1),
]
/** Dirección del pie visto desde la canilla: hacia adelante del tobillo */
const shinFront = (s: Skeleton): Vec => {
  const v = sub(s.leg.points[2], s.leg.points[1])
  const l = Math.hypot(v[0], v[1])
  return [-v[1] / l, v[0] / l, 0]
}
/** Punto medio de los tobillos, corrido `d` hacia el frente de la canilla */
const ankles = (s: Skeleton, d: number) =>
  add(mid(s.leg.points[2], s.legB.points[2]), scale(shinFront(s), d))

const stand = (over: Partial<Pose> = {}): Pose => ({
  hip: [0, 67, 0],
  torso: 90,
  arm: HANG,
  leg: foot(1),
  ...over,
})
const seated = (over: Partial<Pose> = {}): Pose => ({
  hip: [-10, 37, 0],
  torso: 97,
  arm: [-75, -20, 8, 0],
  leg: SIT,
  ...over,
})
const lying = (arm: Limb): Pose => ({ hip: [16, 40, 0], torso: 180, arm, leg: kneeUp(40, 14) })

/* ---------- Sentadillas y bisagras ---------- */

const onBack: Limb = { rel: [-5, -1, 25], pole: [-0.5, -1, 0] }
const squatA = stand({ torso: 88, arm: onBack, leg: foot(2, 12) })
const squatB: Pose = { hip: [-20, 34, 0], torso: 58, arm: onBack, leg: foot(2, 12) }
const barOnBack = (s: Skeleton) => inFrame(s.chest, [-7, 1, 0])

const hinge = (arm: Limb): Pose => ({ hip: [-18, 63, 0], torso: 14, arm, leg: foot(2, 9) })

/* ---------- Máquinas ---------- */

const legExtension = {
  a: seated({
    hip: [-14, 48, 0],
    torso: 102,
    arm: { to: [-8, 42, 17], pole: [-1, 0, 0.3] },
    leg: [0, -100, 3, 0],
  }),
}
const HOLD_SEAT: Limb = { to: [-8, 42, 17], pole: [-1, 0, 0.3] }
const lift = (t: number, k = 22) => t * k

/** Palanca desde el eje de la rodilla hasta el rodillo */
const kneeLever = (s: Skeleton, d: number): Prim[] => {
  const knee = mid(s.leg.points[1], s.legB.points[1])
  const end = ankles(s, d)
  return [
    ...both((z) => [bar([knee[0], knee[1], z * 15], [end[0], end[1], z * 15], 1.8)]),
    roller(end, 15),
  ]
}

const pullUp = (hip: Vec, torso: number, leg: Limb): Pose => ({
  hip,
  torso,
  arm: { to: [0, 156, 25], pole: [0.3, -1, 0.5] },
  leg,
})

const press = (rel: Vec, pole: Vec = [0, -1, 0.7]): Limb => ({ rel, pole })

/** Línea recta de tobillos a hombros, con el hombro a la altura `y` */
const plankBody = (ankleX: number, ankleY: number, y: number) => {
  const a = (Math.asin((y - ankleY) / 104) * 180) / Math.PI
  return { hip: add([ankleX, ankleY, 0], scale(dir(a), 64)), torso: a }
}
const pushUp = (y: number): Pose => ({
  ...plankBody(-62, 9, y),
  arm: { to: [36, 3, 21], pole: [-1, 0.4, 0.7] },
  leg: { to: [-62, 9, 6], pole: [0, -1, 0] },
  foot: -46,
})
const kneePushUp = (y: number): Pose => {
  const a = (Math.asin((y - 6) / 73) * 180) / Math.PI
  return {
    hip: add([-36, 6, 0], scale(dir(a), 33)),
    torso: a,
    arm: { to: [28, 3, 21], pole: [-1, 0.4, 0.7] },
    leg: [180 + a, 145, 0, 0],
  }
}

const kneel = { leg: { to: [-25, 5, 7], pole: [1, -1, 0] } as Limb, foot: 180 }

const lunge = (hip: Vec, arm: Limb): Pose => ({
  hip,
  torso: 88,
  arm,
  leg: foot(22),
  legB: kneeDown(-36, 12),
  footB: -52,
})

/** Mancuerna perpendicular al antebrazo (agarre martillo) */
const hammer = ({ points: [, m, e] }: Skeleton['arm']) => {
  const v = sub(e, m)
  const l = Math.hypot(v[0], v[1])
  return dumbbell(e, [-v[1] / l, v[0] / l, 0])
}
const CURL_DOWN: Limb = [-92, -82, 4, 0]
const CURL_UP: Limb = [-80, 60, 4, 0]

export const MOTIONS: Record<string, Motion> = {
  'prensa-de-piernas': {
    a: {
      hip: [-20, 21, 0],
      torso: 132,
      arm: { to: [-15, 14, 18], pole: [-1, 0, 0.4] },
      leg: { to: [11, 52, 10], pole: [-1, 1, 0.3] },
      foot: 135,
    },
    b: {
      hip: [-20, 21, 0],
      torso: 132,
      arm: { to: [-15, 14, 18], pole: [-1, 0, 0.4] },
      leg: { to: [23, 64, 10], pole: [-1, 1, 0.3] },
      foot: 135,
    },
    camera: cam(18, 16),
    gear: (s) => {
      const plate = add(add(ankleR(s), scale(dir(135), 6)), scale(dir(45), 5))
      const c: Vec = [plate[0], plate[1], 0]
      const base = add(c, add(scale(dir(45), 6), scale(dir(-45), 20)))
      return [
        backrest(s, 48),
        box([-16, 11, 0], [30, 5, 24], 'pad', 12),
        box([-14, 4, 0], [44, 4, 26]),
        box(c, [3, 40, 40], 'touch', 45),
        ...both((z) => [
          bar([-16, 6, z * 24], [58, 80, z * 24], 2),
          bar([58, 80, z * 24], [58, 2, z * 24], 2),
          grip([-15, 14, z * 18], [4, 0, 0]),
        ]),
        bar([58, 2, -24], [58, 2, 24], 2),
        ...barbell(base, 40, 9),
      ]
    },
  },
  'sentadilla-hack-en-maquina': {
    a: {
      hip: [-3, 70, 0],
      torso: 110,
      arm: { rel: [9, 0, 16], pole: [0.3, -1, 0.3] },
      leg: foot(18, 11, 11),
      foot: 20,
    },
    b: {
      hip: [8, 40, 0],
      torso: 110,
      arm: { rel: [9, 0, 16], pole: [0.3, -1, 0.3] },
      leg: foot(18, 11, 11),
      foot: 20,
    },
    camera: cam(38),
    gear: (s) => [
      backrest(s, 50, 24),
      ...both((z) => [
        bar([18, 2, z * 17], [-29, 131, z * 17], 2),
        box(inFrame(s.chest, [1, 7.5, z * 13]), [15, 5, 8], 'touch', 20),
        bar(inFrame(s.chest, [6, 5, z * 16]), inFrame(s.chest, [12, 0, z * 16]), 1.8, 'touch'),
      ]),
      bar([-29, 131, -17], [-29, 131, 17], 2),
      bar([-29, 131, 0], [-34, 2, 0], 2),
      box([22, 5, 0], [30, 4, 42], 'touch', 20),
      box([-6, 1.5, 0], [66, 3, 30]),
      ...barbell(inFrame(s.hip, [-14, 22, 0]), 34, 11),
    ],
  },
  'sentadilla-goblet': {
    a: stand({ arm: { rel: [13, -10, 3], pole: [0, -1, 0.4] }, leg: foot(2, 14) }),
    b: {
      hip: [-16, 33, 0],
      torso: 72,
      arm: { rel: [13, -10, 3], pole: [0, -1, 0.4] },
      leg: { to: [2, 4, 14], pole: [1, 0.2, 0.5] },
    },
    camera: cam(42),
    gear: (s) => dumbbell(add(hands(s), scale(s.chest.up, -5)), s.chest.up),
  },
  'sentadilla-con-barra': {
    a: squatA,
    b: squatB,
    camera: cam(40),
    gear: (s) => barbell(barOnBack(s)),
  },
  'peso-muerto-rumano-con-mancuernas': {
    a: stand({ arm: { to: [8, 58, 15], pole: [-1, 0, 0.4] } }),
    b: hinge({ to: [10, 27, 15], pole: [-1, 0, 0.4] }),
    camera: cam(32),
    gear: (s) => dumbbells(s, Z),
  },
  'peso-muerto-con-barra': {
    a: { hip: [-20, 42, 0], torso: 32, arm: { to: [9, 14, 18], pole: [-1, 0, 0.3] }, leg: foot(2) },
    b: stand({ arm: { to: [9, 58, 18], pole: [-1, 0, 0.3] } }),
    camera: cam(35),
    gear: (s) => barbell(hands(s)),
  },
  'peso-muerto-con-kettlebell': {
    a: {
      hip: [-20, 44, 0],
      torso: 34,
      arm: { to: [8, 20, 3], pole: [-1, 0, 0.3] },
      leg: foot(2, 15),
    },
    b: stand({ arm: { to: [10, 58, 3], pole: [-1, 0, 0.3] }, leg: foot(2, 15) }),
    camera: cam(42),
    gear: (s) => kettlebell(hands(s)),
  },
  'pull-through-en-polea': {
    a: {
      hip: [-18, 60, 0],
      torso: 18,
      arm: { to: [-14, 36, 3], pole: [0.5, -1, 0.3] },
      leg: foot(2, 15),
    },
    b: stand({ arm: { to: [9, 58, 3], pole: [-1, 0, 0.3] }, leg: foot(2, 15) }),
    camera: cam(28),
    gear: (s, t) => [
      ...tower(-62, 0, 12, lift(t)),
      ...cable([-58, 12, 0], hands(s)),
      grip(hands(s), [0, 0, 6], 2),
    ],
  },

  /* ---------- Zancadas ---------- */
  'zancadas-con-mancuernas': {
    a: lunge([-7, 61, 0], HANG),
    b: lunge([-7, 37, 0], HANG),
    camera: cam(30),
    gear: (s) => dumbbells(s, X),
  },
  'zancada-inversa-en-smith': {
    a: lunge([-7, 61, 0], onBack),
    b: lunge([-7, 37, 0], onBack),
    camera: cam(35),
    gear: (s) => {
      const c = barOnBack(s)
      return [
        ...barbell(c, 52, 11),
        ...both((z) => [
          bar([c[0], 0, z * 36], [c[0], 134, z * 36], 1.8),
          box([c[0], 1.5, z * 36], [40, 3, 5]),
          box([c[0], c[1], z * 36], [5, 7, 5], 'touch'),
        ]),
        bar([c[0], 134, -36], [c[0], 134, 36], 1.8),
      ]
    },
  },
  'step-up-con-mancuernas': {
    a: {
      hip: [-3, 60, 0],
      torso: 80,
      arm: HANG,
      leg: { to: [-14, 4, 8], pole: [1, 0, 0] },
      legB: foot(18, 9, 29),
    },
    b: {
      hip: [16, 91, 0],
      torso: 90,
      arm: HANG,
      leg: { to: [2, 38, 8], pole: [1, 0, 0] },
      legB: foot(18, 9, 29),
    },
    camera: cam(32),
    gear: (s) => [box([25, 12.5, 0], [36, 25, 46], 'pad'), ...dumbbells(s, X)],
  },
  'sentadilla-bulgara-con-mancuernas': {
    a: { ...lunge([-3, 61, 0], HANG), legB: kneeDown(-42, 35), footB: -170 },
    b: { ...lunge([-8, 38, 0], HANG), torso: 78, legB: kneeDown(-42, 35), footB: -170 },
    camera: cam(30),
    gear: (s) => [
      box([-52, 28, 0], [20, 5, 44], 'pad'),
      ...both((z) => [box([-52, 13, z * 17], [14, 26, 4])]),
      ...dumbbells(s, X),
    ],
  },

  /* ---------- Cadera ---------- */
  'hip-thrust-con-barra': {
    a: {
      hip: [0, 17, 0],
      torso: 149,
      head: 125,
      arm: { to: [4, 27, 18], pole: [-0.6, -1, 0.6] },
      leg: kneeUp(33, 11),
    },
    b: {
      hip: [5, 40, 0],
      torso: 178,
      head: 150,
      arm: { to: [6, 51, 18], pole: [-0.6, -1, 0.6] },
      leg: kneeUp(33, 11),
    },
    camera: cam(38, 18),
    gear: (s) => [
      box([-42, 30, 0], [18, 5, 60], 'pad'),
      ...both((z) => [box([-42, 13.5, z * 24], [13, 27, 4])]),
      ...barbell(add(s.hip.origin, [2, 10.5, 0])),
    ],
  },
  'hip-thrust-en-maquina': {
    a: {
      hip: [0, 20, 0],
      torso: 149,
      head: 125,
      arm: { to: [8, 25, 21], pole: [-0.6, -1, 0.6] },
      leg: kneeUp(33, 11, 9),
    },
    b: {
      hip: [5, 43, 0],
      torso: 178,
      head: 150,
      arm: { to: [10, 46, 21], pole: [-0.6, -1, 0.6] },
      leg: kneeUp(33, 11, 9),
    },
    camera: cam(35, 18),
    gear: (s) => {
      const belt = add(s.hip.origin, [2, 9, 0])
      return [
        box([-44, 33, 0], [16, 7, 34], 'pad'),
        box([-44, 15, 0], [12, 29, 26]),
        box([-6, 1.5, 0], [92, 3, 34]),
        box([38, 4, 0], [24, 4, 38], 'touch', 8),
        box(belt, [9, 6, 32], 'touch'),
        ...both((z) => [
          bar([-30, 8, z * 25], [belt[0], belt[1], z * 25], 2),
          bar([belt[0], belt[1], z * 15], [belt[0], belt[1], z * 25], 2),
        ]),
        ...barbell([belt[0] - 14, belt[1] - 8, 0], 40, 10).slice(1),
      ]
    },
  },
  'puente-de-gluteos': {
    a: {
      hip: [0, 8, 0],
      torso: 180,
      head: 180,
      arm: { to: [4, 4, 23], pole: [0, 0, 1] },
      leg: kneeUp(28, 9),
    },
    b: {
      hip: [-5, 28, 0],
      torso: 210,
      head: 180,
      arm: { to: [4, 4, 23], pole: [0, 0, 1] },
      leg: kneeUp(28, 9),
    },
    camera: cam(30, 20),
    gear: () => [mat(-66, 46)],
  },
  'patada-de-gluteo-en-polea': {
    a: {
      hip: [0, 67, 0],
      torso: 72,
      arm: { to: [44, 92, 9], pole: [0, -1, 0.2] },
      leg: [-86, -92, 0, 0],
      legB: foot(2, 7),
    },
    b: {
      hip: [0, 67, 0],
      torso: 64,
      arm: { to: [44, 92, 9], pole: [0, -1, 0.2] },
      leg: [-138, -146, 0, 0],
      legB: foot(2, 7),
    },
    camera: cam(14),
    gear: (s, t) => [
      ...tower(52, 0, 9, lift(t)),
      grip([44, 92, 0], [0, 0, 11]),
      ...cable([49, 9, 4], ankleR(s)),
      grip(ankleR(s), [0, 0, 1.5], 3.8),
    ],
  },
  'abduccion-de-cadera-en-maquina': {
    a: seated({ hip: [-8, 40, 0], torso: 103, arm: HOLD_SEAT, leg: [0, -90, 3, 0] }),
    b: seated({ hip: [-8, 40, 0], torso: 103, arm: HOLD_SEAT, leg: [0, -90, 40, 0] }),
    camera: cam(62, 24),
    gear: (s, t) => [
      ...seat([-8, 40, 0], 24),
      backrest(s),
      ...stack(-40, 0, lift(t)),
      ...both((z) => {
        const k = z > 0 ? s.leg.points[1] : s.legB.points[1]
        const pad: Vec = [k[0] - 3, k[1] - 2, k[2] + z * 7]
        return [
          bar([pad[0], pad[1] - 7, pad[2]], [pad[0], pad[1] + 7, pad[2]], 3.4, 'touch'),
          bar([4, 16, z * 8], [pad[0], 16, pad[2]], 1.8),
          bar([pad[0], 16, pad[2]], [pad[0], pad[1] - 8, pad[2]], 1.8),
          grip([-8, 42, z * 17], [4, 0, 0], 1.9),
        ]
      }),
    ],
  },
  'abduccion-de-cadera-en-polea': {
    a: stand({
      arm: { to: [4, 72, 17], pole: [-0.5, 0, 1] },
      armB: { to: [6, 92, 42], pole: [0, -1, 0] },
      leg: [-88, -90, -4, -4],
      legB: foot(1, 7),
    }),
    b: stand({
      arm: { to: [4, 72, 17], pole: [-0.5, 0, 1] },
      armB: { to: [6, 92, 42], pole: [0, -1, 0] },
      leg: [-88, -90, 36, 36],
      legB: foot(1, 7),
    }),
    camera: cam(74, 10),
    gear: (s, t) => [
      ...tower(4, -54, 9, lift(t)),
      grip([6, 92, -42], [0, 9, 0]),
      ...cable([12, 9, -46], ankleR(s)),
      grip(ankleR(s), [0, 0, 1], 3.8),
    ],
  },
  'caminata-lateral-con-banda': {
    a: {
      hip: [-8, 57, 0],
      torso: 76,
      arm: { rel: [14, -16, 5], pole: [0, -1, 1] },
      leg: foot(0, 10),
      legB: foot(0, 10),
    },
    b: {
      hip: [-8, 55, 9],
      torso: 76,
      arm: { rel: [14, -16, 5], pole: [0, -1, 1] },
      leg: foot(0, 34),
      legB: foot(0, 10),
    },
    camera: cam(74),
    gear: (s) => {
      const [r, l] = [s.leg.points[1], s.legB.points[1]]
      return both((k) => [bar(add(r, [k * 4.4, 4, 3]), add(l, [k * 4.4, 4, -3]), 1.4, 'touch')])
    },
  },

  /* ---------- Rodilla ---------- */
  'extension-de-cuadriceps-en-maquina': {
    a: legExtension.a,
    b: { ...legExtension.a, leg: [0, -6, 3, 0] },
    camera: cam(32),
    gear: (s, t) => [
      ...seat([-14, 48, 0]),
      backrest(s),
      ...stack(-48, 0, lift(t)),
      ...kneeLever(s, 6.5),
      ...both((z) => [grip([-8, 42, z * 17], [4, 0, 0], 1.9)]),
    ],
  },
  'extension-de-rodilla-en-polea': {
    a: { ...legExtension.a, torso: 92, leg: [0, -105, 3, 0], legB: [0, -90, 3, 0] },
    b: { ...legExtension.a, torso: 92, leg: [0, -8, 3, 0], legB: [0, -90, 3, 0] },
    camera: cam(24),
    gear: (s, t) => [
      ...bench(-32, 12, 41, 30),
      ...tower(-58, 7, 8, lift(t)),
      ...cable([-54, 8, 9], ankleR(s)),
      grip(ankleR(s), [0, 0, 1.5], 3.8),
    ],
  },
  'extension-de-rodilla-con-banda': {
    a: { ...legExtension.a, torso: 92, leg: [0, -105, 3, 0], legB: [0, -90, 3, 0] },
    b: { ...legExtension.a, torso: 92, leg: [0, -8, 3, 0], legB: [0, -90, 3, 0] },
    camera: cam(24),
    gear: (s) => [
      box([-10, 38.5, 0], [40, 5, 32], 'pad'),
      ...both((z) => [-27, 7].map((x) => bar([x, 0, z * 13], [x, 36, z * 13], 1.8))),
      bar([-27, 7, 13], ankleR(s), 1.5, 'touch'),
    ],
  },
  'curl-femoral-sentado-en-maquina': {
    a: { ...legExtension.a, leg: [0, -8, 3, 0] },
    b: { ...legExtension.a, leg: [0, -112, 3, 0] },
    camera: cam(32),
    gear: (s, t) => [
      ...seat([-14, 48, 0]),
      backrest(s),
      ...stack(-48, 0, lift(t)),
      ...kneeLever(s, -6.5),
      box([12, 57, 0], [9, 5, 30], 'touch'),
      ...both((z) => [bar([12, 57, z * 15], [16, 36, z * 15], 1.8)]),
    ],
  },
  'curl-femoral-acostado-en-maquina': {
    a: {
      hip: [0, 43, 0],
      torso: 0,
      head: 12,
      arm: { to: [52, 26, 15], pole: [0, -0.4, 1] },
      leg: [180, 180, 0, 0],
    },
    b: {
      hip: [0, 43, 0],
      torso: 0,
      head: 12,
      arm: { to: [52, 26, 15], pole: [0, -0.4, 1] },
      leg: [180, 72, 0, 0],
    },
    camera: cam(22, 18),
    gear: (s, t) => [
      box([10, 33.5, 0], [86, 5, 24], 'pad'),
      ...[-22, 40].map((x) => box([x, 15.5, 0], [4, 31, 16])),
      box([8, 1.5, 0], [84, 3, 22]),
      ...stack(68, 0, lift(t)),
      ...kneeLever(s, -6.5),
      ...both((z) => [
        grip([52, 26, z * 15], [4, 0, 0]),
        bar([44, 30, z * 11], [52, 26, z * 15], 1.5),
      ]),
    ],
  },
  'curl-nordico': {
    a: {
      hip: [0, 38, 0],
      torso: 90,
      arm: { rel: [16, -14, 9], pole: [0, -1, 0.4] },
      ...kneel,
      leg: { to: [-31, 6, 7], pole: [1, -1, 0] },
    },
    b: {
      hip: [27, 24, 0],
      torso: 36,
      arm: { rel: [22, 4, 13], pole: [0, -1, 0.5] },
      ...kneel,
      leg: { to: [-31, 6, 7], pole: [1, -1, 0] },
    },
    camera: cam(24),
    gear: () => [
      box([0, 1, 0], [26, 2, 34], 'pad'),
      roller([-28, 12.5, 0], 15),
      ...both((z) => [bar([-28, 0, z * 17], [-28, 12.5, z * 17], 2)]),
      box([-28, 1, 0], [18, 2, 40]),
    ],
  },

  /* ---------- Pantorrilla ---------- */
  'elevacion-de-talones-de-pie-en-maquina': {
    a: {
      hip: [0, 72, 0],
      torso: 90,
      arm: { rel: [13, 3, 15], pole: [0.2, -1, 0.3] },
      leg: { to: [0, 8, 8], pole: [1, 0, 0] },
      foot: 20,
    },
    b: {
      hip: [2, 85, 0],
      torso: 90,
      arm: { rel: [13, 3, 15], pole: [0.2, -1, 0.3] },
      leg: { to: [3, 21, 8], pole: [1, 0, 0] },
      foot: -48,
    },
    camera: cam(26),
    gear: (s, t) => [
      box([16, 5, 0], [16, 10, 34], 'touch'),
      ...stack(-36, 0, lift(t, 13), 120),
      ...both((z) => {
        const p = inFrame(s.chest, [2, 8, z * 13])
        return [
          box(p, [17, 5, 9], 'touch'),
          bar([-36, 104, z * 13], p, 1.9),
          bar(p, inFrame(s.chest, [14, 3, z * 15]), 1.6),
        ]
      }),
    ],
  },
  'elevacion-de-talones-sentado-en-maquina': {
    a: {
      hip: [-22, 38, 0],
      torso: 90,
      arm: { to: [6, 52, 10], pole: [-0.4, -1, 0.4] },
      leg: { to: [9, 8, 8], pole: [1, 1, 0] },
      foot: 20,
    },
    b: {
      hip: [-22, 38, 0],
      torso: 90,
      arm: { to: [6, 60, 10], pole: [-0.4, -1, 0.4] },
      leg: { to: [12, 20, 8], pole: [1, 1, 0] },
      foot: -45,
    },
    camera: cam(30),
    gear: (s) => {
      const k = mid(s.leg.points[1], s.legB.points[1])
      const pad: Vec = [k[0] - 3, k[1] + 7, 0]
      return [
        ...seat([-22, 38, 0], 24),
        box([25, 5, 0], [16, 10, 34], 'touch'),
        box(pad, [13, 5, 30], 'touch'),
        ...both((z) => [bar([pad[0], pad[1], z * 9], [pad[0], pad[1] + 9, z * 9], 1.6)]),
        bar([pad[0], pad[1] + 9, -9], [pad[0], pad[1] + 9, 9], 1.6),
        bar([48, 36, 0], [pad[0], pad[1], 0], 2),
        bar([48, 36, 0], [48, 2, 0], 2),
        box([14, 1.5, 0], [78, 3, 12]),
        ...barbell([pad[0] + 18, pad[1] - 3, 0], 22, 10),
      ]
    },
  },
  'elevacion-de-talones-a-una-pierna-con-mancuerna': {
    a: {
      hip: [0, 72, 0],
      torso: 90,
      arm: HANG,
      armB: { to: [20, 92, 17], pole: [0, -1, 0.3] },
      leg: { to: [0, 8, 6], pole: [1, 0, 0] },
      foot: 20,
      legB: [-82, -165, 0, 0],
    },
    b: {
      hip: [2, 85, 0],
      torso: 90,
      arm: HANG,
      armB: { to: [20, 92, 17], pole: [0, -1, 0.3] },
      leg: { to: [3, 21, 6], pole: [1, 0, 0] },
      foot: -48,
      legB: [-82, -165, 0, 0],
    },
    camera: cam(30),
    gear: (s) => [
      box([18, 5, 0], [20, 10, 34], 'pad'),
      bar([20, 0, -17], [20, 122, -17], 2.2, 'touch'),
      ...dumbbell(handR(s), X),
    ],
  },

  /* ---------- Pecho ---------- */
  'press-de-banca-con-barra': {
    a: lying({ to: [-14, 52, 27], pole: [0.3, -1, 0.5] }),
    b: lying({ to: [-22, 88, 25], pole: [0.3, -1, 0.5] }),
    camera: cam(42, 24),
    gear: (s) => [
      ...bench(-50, 26, 33),
      ...both((z) => [
        bar([-38, 0, z * 34], [-38, 74, z * 34], 2),
        box([-36, 74, z * 34], [8, 3, 5]),
        box([-38, 1.5, z * 34], [26, 3, 5]),
      ]),
      ...barbell(hands(s), 52),
    ],
  },
  'press-de-banca-con-mancuernas': {
    a: lying({ to: [-14, 53, 30], pole: [0.3, -1, 0.5] }),
    b: lying({ to: [-22, 88, 11], pole: [0.3, -1, 0.5] }),
    camera: cam(50, 26),
    gear: (s) => [...bench(-50, 26, 33), ...dumbbells(s, Z)],
  },
  'press-de-pecho-en-maquina': {
    a: seated({ arm: press([13, -9, 25], [-1, -0.4, 0.8]) }),
    b: seated({ arm: press([47, -7, 17], [-1, -0.4, 0.8]) }),
    camera: cam(40, 18),
    gear: (s, t) => [
      ...seat([-10, 37, 0]),
      backrest(s, 52),
      ...stack(-44, 0, lift(t), 118),
      bar([-14, 118, -30], [-14, 118, 30], 2),
      bar([-44, 118, 0], [-14, 118, 0], 2),
      ...eachHand(s, (h, z) => [
        bar([-14, 118, z * 30], [h[0], h[1], z * 30], 2),
        grip([h[0], h[1], (h[2] + z * 30) / 2], [0, 0, Math.abs(z * 30 - h[2]) / 2 + 3]),
      ]),
    ],
  },
  'flexiones-con-rodillas-apoyadas': {
    a: kneePushUp(48),
    b: kneePushUp(14),
    camera: cam(32, 20),
    gear: () => [mat(-70, 54, 56)],
  },
  flexiones: { a: pushUp(49), b: pushUp(14), camera: cam(32, 20) },
  'press-inclinado-con-mancuernas': {
    a: {
      hip: [14, 38, 0],
      torso: 148,
      arm: { to: [-6, 70, 30], pole: [0.4, -1, 0.5] },
      leg: foot(40, 14),
    },
    b: {
      hip: [14, 38, 0],
      torso: 148,
      arm: { to: [-18, 107, 11], pole: [0.4, -1, 0.5] },
      leg: foot(40, 14),
    },
    camera: cam(48, 20),
    gear: (s) => [
      box([14, 29, 0], [26, 5, 20], 'pad'),
      backrest(s, 54, 20),
      box([14, 13, 0], [5, 27, 10]),
      bar([12, 24, 0], [-24, 40, 0], 2),
      bar([-24, 48, 0], [-28, 2, 0], 2),
      box([-6, 1.5, 0], [56, 3, 24]),
      ...dumbbells(s, Z),
    ],
  },
  'pec-deck-en-maquina': {
    a: seated({ arm: [-2, 0, 84, 66] }),
    b: seated({ arm: [-2, 0, 14, -30] }),
    camera: cam(60, 24),
    gear: (s, t) => [
      ...seat([-10, 37, 0]),
      backrest(s, 52),
      ...stack(-44, 0, lift(t), 122),
      bar([-44, 122, 0], [-10, 122, 0], 2),
      ...eachHand(s, (h, z) => [
        bar([-10, 122, z * 13], [-10, 122, 0], 2),
        bar([-10, 122, z * 13], [h[0], 122, h[2]], 2),
        bar([h[0], 122, h[2]], [h[0], h[1] + 6, h[2]], 1.8),
        grip(h, [0, 7, 0]),
      ]),
    ],
  },
  'cruce-de-poleas': {
    a: stand({
      hip: [1, 65, 0],
      torso: 78,
      arm: [-8, 4, 82, 62],
      leg: foot(18, 7),
      legB: foot(-16, 7),
    }),
    b: stand({
      hip: [1, 65, 0],
      torso: 74,
      arm: [-34, -30, 16, -32],
      leg: foot(18, 7),
      legB: foot(-16, 7),
    }),
    camera: cam(66, 14),
    gear: (s, t) => [
      ...both((z) => tower(-14, z * 74, 124, lift(t))),
      ...eachHand(s, (h, z) => [...cable([-12, 124, z * 64], h), grip(h, [3, 3, 0])]),
    ],
  },
  'aperturas-con-mancuernas': {
    a: lying([92, 88, 78, 58]),
    b: lying([92, 90, 14, -14]),
    camera: cam(62, 30),
    gear: (s) => [...bench(-50, 26, 33), ...dumbbells(s, X)],
  },
  'pajaros-en-maquina': {
    a: seated({ torso: 86, arm: [-2, 0, 8, -10] }),
    b: seated({ torso: 86, arm: [-2, 0, 84, 74] }),
    camera: cam(-48, 22),
    gear: (s, t) => [
      ...seat([-10, 37, 0]),
      box(inFrame(s.chest, [9, -10, 0]), [5, 30, 20], 'touch', -4),
      bar([14, 60, 0], [40, 60, 0], 2),
      ...stack(44, 0, lift(t), 122),
      bar([44, 122, 0], [-6, 122, 0], 2),
      ...eachHand(s, (h, z) => [
        bar([-6, 122, z * 13], [-6, 122, 0], 2),
        bar([-6, 122, z * 13], [h[0], 122, h[2]], 2),
        bar([h[0], 122, h[2]], [h[0], h[1] + 6, h[2]], 1.8),
        grip(h, [0, 7, 0]),
      ]),
    ],
  },
  'fondos-en-paralelas': {
    a: {
      hip: [2, 95, 0],
      torso: 86,
      arm: { to: [2, 87, 20], pole: [-1, 0.2, 0.2] },
      leg: [-80, -160, 0, 0],
    },
    b: {
      hip: [-6, 72, 0],
      torso: 68,
      arm: { to: [2, 87, 20], pole: [-1, 0.2, 0.2] },
      leg: [-80, -160, 0, 0],
    },
    camera: cam(34, 16),
    gear: () =>
      both((z) => [
        bar([-26, 85, z * 20], [30, 85, z * 20], 2, 'touch'),
        ...[-22, 26].map((x) => bar([x, 0, z * 20], [x, 85, z * 20], 1.9)),
        box([2, 1.5, z * 20], [58, 3, 5]),
      ]),
  },

  /* ---------- Hombros ---------- */
  'press-de-hombros-con-mancuernas-sentado': {
    a: seated({ torso: 95, arm: press([3, 9, 30], [0.1, -1, 0.5]) }),
    b: seated({ torso: 95, arm: press([1, 48, 11], [0.1, -1, 0.5]) }),
    camera: cam(52),
    gear: (s) => [...seat([-10, 37, 0]), backrest(s, 50), ...dumbbells(s, Z)],
  },
  'press-de-hombros-en-maquina': {
    a: seated({ torso: 95, arm: press([4, 7, 27], [0.1, -1, 0.5]) }),
    b: seated({ torso: 95, arm: press([1, 47, 19], [0.1, -1, 0.5]) }),
    camera: cam(46, 16),
    gear: (s, t) => [
      ...seat([-10, 37, 0]),
      backrest(s, 50),
      ...stack(-50, 0, lift(t), 100),
      ...eachHand(s, (h, z) => [
        bar([-50, 82, z * 31], [h[0], h[1], z * 31], 2),
        grip([h[0], h[1], (h[2] + z * 31) / 2], [0, 0, Math.abs(z * 31 - h[2]) / 2 + 3]),
      ]),
      bar([-50, 82, -31], [-50, 82, 31], 2),
    ],
  },
  'press-militar-con-barra': {
    a: stand({ arm: press([13, -3, 19], [0.6, -1, 0.2]), leg: foot(1, 11) }),
    b: stand({ arm: press([2, 49, 19], [0.6, -1, 0.2]), leg: foot(1, 11) }),
    camera: cam(42),
    gear: (s) => barbell(hands(s)),
  },
  'elevaciones-laterales-con-mancuernas': {
    a: stand({ arm: [-86, -78, 7, 4], leg: foot(1, 10) }),
    b: stand({ arm: [-70, -40, 84, 76], leg: foot(1, 10) }),
    camera: cam(66, 12),
    gear: (s) => dumbbells(s, X),
  },
  'elevaciones-laterales-en-polea': {
    a: stand({
      arm: [-70, -62, -14, -16],
      armB: { to: [6, 92, 42], pole: [0, -1, 0] },
      leg: foot(1, 10),
    }),
    b: stand({
      arm: [-70, -40, 84, 78],
      armB: { to: [6, 92, 42], pole: [0, -1, 0] },
      leg: foot(1, 10),
    }),
    camera: cam(68, 12),
    gear: (s, t) => [
      ...tower(4, -54, 9, lift(t)),
      grip([6, 92, -42], [0, 9, 0]),
      ...cable([14, 9, -46], handR(s)),
      grip(handR(s), [4, 0, 0]),
    ],
  },
  'elevaciones-laterales-en-maquina': {
    a: seated({ torso: 92, arm: [-88, 0, 10, 0] }),
    b: seated({ torso: 92, arm: [-70, 0, 82, 0] }),
    camera: cam(60, 18),
    gear: (s, t) => [
      ...seat([-10, 37, 0]),
      backrest(s, 48),
      ...stack(-46, 0, lift(t), 100),
      ...both((z) => {
        const c = z > 0 ? s.arm : s.armB
        const out = z > 0 ? 1 : -1
        const e = c.points[1]
        const up = sub(e, c.points[0])
        // Hacia afuera del brazo, en el plano del frente
        const n: Vec = [0, (Math.abs(up[2]) / 26) * 6.5, (out * -up[1] * 6.5) / 26]
        const pad = add(e, n)
        return [
          bar(add(pad, [-6, 0, 0]), add(pad, [8, 0, 0]), 3.2, 'touch'),
          bar([-26, 78, z * 13], [-26, pad[1], pad[2]], 1.9),
          bar([-26, pad[1], pad[2]], add(pad, [-6, 0, 0]), 1.9),
          bar([-46, 78, z * 9], [-26, 78, z * 13], 1.9),
        ]
      }),
    ],
  },
  'face-pull-en-polea': {
    a: stand({
      torso: 92,
      arm: { to: [46, 112, 4], pole: [0, -0.4, 1] },
      leg: foot(12),
      legB: foot(-10),
    }),
    b: stand({
      torso: 95,
      arm: { to: [12, 118, 21], pole: [-0.4, 0.1, 1] },
      leg: foot(12),
      legB: foot(-10),
    }),
    camera: cam(44, 16),
    gear: (s, t) => {
      const knot = add(hands(s), [9, 0, 0])
      return [
        ...tower(78, 0, 114, lift(t)),
        ...cable([74, 114, 0], knot),
        ...eachHand(s, (h) => [bar(knot, h, 1.5, 'touch')]),
      ]
    },
  },

  /* ---------- Espalda ---------- */
  'remo-sentado-en-maquina': {
    a: seated({ torso: 88, arm: press([46, -8, 15], [-0.4, -1, 0.3]) }),
    b: seated({ torso: 88, arm: press([12, -14, 17], [-1, -0.2, 0.2]) }),
    camera: cam(-24, 16),
    gear: (s, t) => [
      ...seat([-10, 37, 0]),
      box([5, 65, 0], [5, 26, 20], 'touch'),
      bar([8, 62, 0], [52, 62, 0], 2),
      ...stack(58, 0, lift(t), 104),
      ...eachHand(s, (h, z) => [
        bar([40, 14, z * 17], [h[0], h[1] - 7, z * 17], 1.9),
        bar([40, 14, z * 17], [58, 14, z * 11], 1.9),
        grip([h[0], h[1], z * 17], [0, 7, 0]),
      ]),
    ],
  },
  'remo-en-polea-baja': {
    a: {
      hip: [-26, 24, 0],
      torso: 74,
      arm: { to: [32, 51, 4], pole: [-0.4, -1, 0.3] },
      leg: { to: [27, 24, 9], pole: [0, 1, 0.2] },
      foot: 70,
    },
    b: {
      hip: [-26, 24, 0],
      torso: 95,
      arm: { to: [-9, 45, 4], pole: [-1, -0.1, 0.4] },
      leg: { to: [27, 24, 9], pole: [0, 1, 0.2] },
      foot: 70,
    },
    camera: cam(22, 18),
    gear: (s, t) => [
      ...bench(-44, 14, 17.5),
      ...both((z) => [box([35, 28, z * 10], [3, 24, 13], 'touch', -12)]),
      box([42, 8, 0], [5, 16, 34]),
      ...tower(62, 0, 40, lift(t)),
      ...cable([58, 40, 0], add(hands(s), [6, 0, 0])),
      grip(hands(s), [0, 0, 6]),
    ],
  },
  'remo-con-mancuerna-a-una-mano': {
    a: {
      hip: [-16, 68, 0],
      torso: 14,
      arm: { to: [24, 33, 17], pole: [-1, 0.6, 0.2] },
      armB: { to: [28, 34, 9], pole: [-0.4, 0, 1] },
      leg: foot(-14, 13),
      legB: { to: [-46, 34, 6], pole: [1, -1, 0] },
      footB: 180,
    },
    b: {
      hip: [-16, 68, 0],
      torso: 16,
      arm: { to: [2, 66, 18], pole: [-1, 0.6, 0.2] },
      armB: { to: [28, 34, 9], pole: [-0.4, 0, 1] },
      leg: foot(-14, 13),
      legB: { to: [-46, 34, 6], pole: [1, -1, 0] },
      footB: 180,
    },
    camera: cam(32, 18),
    gear: (s) => [
      ...bench(-58, 42, 30, 18).map((p) =>
        p.kind === 'box' ? { ...p, c: add(p.c, [0, 0, -9]) } : p,
      ),
      ...dumbbell(handR(s), X),
    ],
  },
  'remo-con-barra': {
    a: {
      hip: [-16, 61, 0],
      torso: 24,
      arm: { to: [18, 32, 19], pole: [-1, 0.6, 0.3] },
      leg: foot(2, 10),
    },
    b: {
      hip: [-16, 61, 0],
      torso: 26,
      arm: { to: [2, 62, 19], pole: [-1, 0.6, 0.3] },
      leg: foot(2, 10),
    },
    camera: cam(34, 16),
    gear: (s) => barbell(hands(s)),
  },
  'jalon-al-pecho-en-polea': {
    a: seated({ torso: 98, arm: { to: [0, 122, 27], pole: [0.2, -1, 0.6] } }),
    b: seated({ torso: 104, arm: { to: [2, 83, 27], pole: [-0.4, -1, 0.4] } }),
    camera: cam(42, 14),
    gear: (s, t) => latMachine(hands(s), t, 38),
  },
  'jalon-agarre-cerrado-en-polea': {
    a: seated({ torso: 98, arm: { to: [2, 124, 4], pole: [0.2, -1, 0.4] } }),
    b: seated({ torso: 104, arm: { to: [6, 80, 4], pole: [-0.6, -1, 0.3] } }),
    camera: cam(36, 14),
    gear: (s, t) => latMachine(hands(s), t, 8),
  },
  'dominadas-asistidas-en-maquina': {
    a: pullUp([-1, 69, 0], 90, [-88, -178, 0, 0]),
    b: pullUp([-7, 98, 0], 84, [-88, -178, 0, 0]),
    camera: cam(40, 14),
    gear: (s, t) => {
      const k = mid(s.leg.points[1], s.legB.points[1])
      return [
        ...pullUpBar(156),
        ...stack(44, 0, lift(1 - t), 118),
        box([k[0] - 8, k[1] - 7, 0], [30, 5, 30], 'touch'),
        bar([k[0] + 6, k[1] - 9, 0], [40, 22, 0], 2),
      ]
    },
  },
  dominadas: {
    a: pullUp([-1, 69, 0], 90, [-84, -140, 0, 0]),
    b: pullUp([-7, 98, 0], 84, [-84, -140, 0, 0]),
    camera: cam(46, 14),
    gear: () => pullUpBar(156),
  },

  /* ---------- Brazos ---------- */
  'curl-de-biceps-con-barra': {
    a: stand({ arm: CURL_DOWN }),
    b: stand({ arm: CURL_UP }),
    camera: cam(42),
    gear: (s) => barbell(hands(s), 42, 10),
  },
  'curl-alterno-con-mancuernas': {
    a: stand({ arm: CURL_UP, armB: CURL_DOWN }),
    b: stand({ arm: CURL_DOWN, armB: CURL_UP }),
    camera: cam(48),
    gear: (s) => dumbbells(s, Z),
  },
  'curl-martillo-con-mancuernas': {
    a: stand({ arm: CURL_DOWN }),
    b: stand({ arm: CURL_UP }),
    camera: cam(40),
    gear: (s) => [...hammer(s.arm), ...hammer(s.armB)],
  },
  'curl-de-biceps-en-polea': {
    a: stand({ arm: CURL_DOWN }),
    b: stand({ arm: CURL_UP }),
    camera: cam(30),
    gear: (s, t) => [
      ...tower(56, 0, 9, lift(t)),
      ...cable([52, 9, 0], hands(s)),
      grip(hands(s), [0, 0, 24], 1.9),
    ],
  },
  'extension-de-triceps-en-polea-con-cuerda': {
    a: stand({ torso: 82, arm: [-97, 28, 2, -18] }),
    b: stand({ torso: 82, arm: [-97, -82, 2, 8] }),
    camera: cam(32),
    gear: (s, t) => {
      const knot = add(hands(s), [2, 9, 0])
      return [
        ...tower(46, 0, 128, lift(t), 136),
        bar([46, 134, 0], [24, 134, 0], 2),
        ...cable([24, 134, 0], knot),
        ...eachHand(s, (h) => [bar(knot, h, 1.5, 'touch')]),
      ]
    },
  },
  'extension-de-triceps-en-polea-con-barra': {
    a: stand({ torso: 82, arm: [-97, 28, 2, -3] }),
    b: stand({ torso: 82, arm: [-97, -82, 2, -3] }),
    camera: cam(32),
    gear: (s, t) => [
      ...tower(46, 0, 128, lift(t), 136),
      bar([46, 134, 0], [24, 134, 0], 2),
      ...cable([24, 134, 0], hands(s)),
      grip(hands(s), [0, 0, 19], 1.9),
    ],
  },
  'extension-de-triceps-sobre-la-cabeza-con-mancuerna': {
    a: stand({ arm: [98, 236, -8, -14] }),
    b: stand({ arm: [94, 90, -8, -14] }),
    camera: cam(12),
    gear: (s) => {
      const v = sub(hands(s), mid(s.arm.points[1], s.armB.points[1]))
      const u = scale(v, 1 / Math.hypot(...v))
      return dumbbell(add(hands(s), scale(u, 4)), u)
    },
  },
  'press-frances-con-barra-z': {
    a: lying([96, 196, -4, 0]),
    b: lying([96, 90, -4, 0]),
    camera: cam(36, 22),
    gear: (s) => [...bench(-50, 26, 33), ...barbell(hands(s), 32, 9)],
  },

  /* ---------- Core ---------- */
  plancha: {
    a: {
      ...plankBody(-62, 9, 30),
      hip: [-1, 20.5, 0],
      arm: [-90, 0, 0, -12],
      leg: { to: [-62, 9, 6], pole: [0, -1, 0] },
      foot: -46,
    },
    b: {
      ...plankBody(-62, 9, 30),
      arm: [-90, 0, 0, -12],
      leg: { to: [-62, 9, 6], pole: [0, -1, 0] },
      foot: -46,
    },
    camera: cam(30, 18),
    gear: () => [mat(-74, 66, 44)],
  },
  'plancha-lateral': {
    a: {
      hip: [0, 17, 0],
      torso: 37,
      head: 20,
      twist: -90,
      hipTwist: -90,
      arm: { to: [4, 27, 2], pole: [0, 1, 0.4] },
      armB: { to: [36, 4, -24], pole: [0, -1, 0] },
      leg: { to: [-60, 11, 0], pole: [0, -1, 0] },
      legB: { to: [-60, 5, 0], pole: [0, -1, 0] },
    },
    b: {
      hip: [-3, 30, 0],
      torso: 20,
      head: 20,
      twist: -90,
      hipTwist: -90,
      arm: { to: [3, 40, 2], pole: [0, 1, 0.4] },
      armB: { to: [36, 4, -24], pole: [0, -1, 0] },
      leg: { to: [-60, 11, 0], pole: [0, -1, 0] },
      legB: { to: [-60, 5, 0], pole: [0, -1, 0] },
    },
    camera: cam(14, 16),
    gear: () => [mat(-78, 66, 44)],
  },
  'crunch-abdominal-en-maquina': {
    a: seated({ torso: 98, chest: 96, arm: { rel: [11, 2, 14], pole: [0.4, -1, 0.5] } }),
    b: seated({ torso: 84, chest: 38, arm: { rel: [11, 2, 14], pole: [0.4, -1, 0.5] } }),
    camera: cam(34, 16),
    gear: (s, t) => {
      const pad = inFrame(s.chest, [9.5, -3, 0])
      return [
        ...seat([-10, 37, 0]),
        box([-20.5, 55, 0], [5, 32, 22], 'pad', 6),
        ...stack(-48, 0, lift(t), 104),
        box(pad, [6, 9, 24], 'touch', angleOf(s.chest) - 90),
        ...both((z) => [
          bar([-26, 58, z * 19], inFrame(s.chest, [9.5, 0, z * 19]), 1.9),
          bar([-48, 58, z * 9], [-26, 58, z * 19], 1.9),
          bar(inFrame(s.chest, [9.5, -3, z * 10]), inFrame(s.chest, [9.5, 0, z * 19]), 1.8),
          grip(inFrame(s.chest, [11, 2, z * 14]), scale(s.chest.up, 4)),
        ]),
      ]
    },
  },
  'crunch-en-polea-alta': {
    a: {
      hip: [-4, 38, 0],
      torso: 82,
      chest: 76,
      arm: { rel: [9, 12, 8], pole: [1, -0.5, 0.4] },
      ...kneel,
    },
    b: {
      hip: [-10, 36, 0],
      torso: 52,
      chest: -12,
      arm: { rel: [9, 12, 8], pole: [1, -0.5, 0.4] },
      ...kneel,
    },
    camera: cam(24, 16),
    gear: (s, t) => {
      const knot = add(hands(s), [4, 8, 0])
      return [
        ...tower(56, 0, 128, lift(t), 136),
        bar([56, 134, 0], [32, 134, 0], 2),
        ...cable([32, 134, 0], knot),
        ...eachHand(s, (h) => [bar(knot, h, 1.5, 'touch')]),
        mat(-36, 24),
      ]
    },
  },
  'lenador-en-polea': {
    a: stand({
      torso: 86,
      twist: -38,
      arm: { to: [16, 116, 40], pole: [0, -1, 0.4] },
      armB: { to: [18, 116, -37], pole: [0, -1, 0.4] },
      leg: foot(1, 17),
    }),
    b: stand({
      hip: [-6, 62, 0],
      torso: 66,
      twist: 38,
      arm: { to: [23, 58, -17], pole: [0, -1, 0.4] },
      armB: { to: [21, 58, 20], pole: [0, -1, 0.4] },
      leg: foot(1, 17),
    }),
    camera: cam(64, 14),
    gear: (s, t) => [
      ...tower(10, 76, 124, lift(t)),
      ...cable([12, 124, 66], hands(s)),
      grip(hands(s), [3, 3, 0]),
    ],
  },
  'elevacion-de-piernas-colgado': {
    a: pullUp([-1, 69, 0], 90, [-90, -96, 0, 0]),
    b: pullUp([-3, 69, 0], 96, [12, -40, 0, 0]),
    camera: cam(34, 14),
    gear: () => pullUpBar(156),
  },
}

/** Máquina de jalón: torre al frente, brazo por encima y rodillo que traba los muslos */
function latMachine(h: Vec, t: number, half: number): Prim[] {
  return [
    ...seat([-10, 37, 0], 26),
    ...stack(46, 0, lift(t), 150),
    bar([46, 152, 0], [2, 152, 0], 2),
    ...cable([2, 152, 0], h),
    grip(h, [0, 0, half], 1.9),
    roller([12, 47, 0], 13),
    bar([12, 47, 0], [32, 47, 0], 1.8),
    bar([32, 47, 0], [32, 2, 0], 2),
    box([18, 1.5, 0], [56, 3, 12]),
  ]
}
