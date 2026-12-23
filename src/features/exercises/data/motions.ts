import type { Contact, Limb, Pose, Vec, View } from '../domain/skeleton'
import type { Equipment, Exercise } from '../domain/types'

/** Lo que se dibuja en el punto de contacto */
export type ToolKind =
  'barbell' | 'dumbbell' | 'kettlebell' | 'cable' | 'band' | 'lever' | 'pad' | 'plate' | 'none'
export type Segment = 'torso' | 'upper' | 'fore' | 'thigh' | 'shin'

export interface Tool {
  /** auto = según el equipo del ejercicio */
  kind: ToolKind | 'auto'
  at: Contact
  /** Polea, punto fijo de la banda o eje de la palanca */
  anchor?: Vec
  /** Orientación de la plataforma (kind 'plate') */
  angle?: number
  /** De frente se dibuja en los dos lados salvo que sea de un solo lado */
  single?: boolean
}

export interface Motion {
  view?: View
  /** Posición de inicio y de máxima contracción */
  a: Pose
  b: Pose
  /** Bancos, asientos y barras: paths SVG */
  props?: string[]
  tool: Tool
  /** Si la escena no entra en el cuadro estándar */
  viewBox?: string
  /** Segmentos a resaltar aunque no se muevan (ejercicios isométricos) */
  focus?: Segment[]
}

/** Con el equipo ya resuelto: lista para dibujar */
export type ResolvedMotion = Motion & { tool: Tool & { kind: ToolKind } }

export const VIEWBOX = '0 0 160 150'
const TALL = '0 -16 160 166'

/** Pie apoyado en el piso en x */
const foot = (x: number, y = 139): Limb => ({ to: [x, y], bend: 1 })
const at = (x: number, y: number, bend: 1 | -1 = 1): Limb => ({ to: [x, y], bend })
const HANG = [-90, -90] as const
/** Barra apoyada en la espalda, con el torso derecho; se rota con el torso */
const barBack = (torso: number) => [-130 + (torso - 90), 70 + (torso - 90)] as const

const BENCH = ['M18 114 H104', 'M28 114 V142', 'M94 114 V142']
const SEAT = ['M44 112 H84', 'M64 112 V142', 'M47 112 L42 66']
const BAR_TOP = ['M46 12 H114']
const BAR_HIGH = ['M46 -2 H114']

const lying = (arm: Limb): Pose => ({
  hip: [94, 108],
  torso: 180,
  arm,
  leg: foot(122),
})

export const MOTIONS = {
  squat: {
    a: { hip: [79, 76], torso: 90, arm: barBack(90), leg: foot(80) },
    b: { hip: [57, 106], torso: 48, arm: barBack(48), leg: foot(80) },
    tool: { kind: 'auto', at: 'hand' },
  },
  goblet: {
    a: { hip: [79, 76], torso: 90, arm: [-70, 100], leg: foot(80) },
    b: { hip: [60, 108], torso: 68, arm: [-92, 78], leg: foot(80) },
    tool: { kind: 'auto', at: 'hand' },
  },
  legPress: {
    a: { hip: [52, 112], torso: 125, arm: [-75, -30], leg: [75, -5], foot: 120 },
    b: { hip: [52, 112], torso: 125, arm: [-75, -30], leg: [40, 40], foot: 120 },
    props: ['M70 122 L138 56', 'M36 124 H70', 'M52 124 V142', 'M44 122 L20 88'],
    tool: { kind: 'plate', at: 'foot', angle: 135 },
  },
  hinge: {
    a: { hip: [77, 76], torso: 88, arm: HANG, leg: foot(80) },
    b: { hip: [60, 80], torso: 12, arm: HANG, leg: foot(80) },
    tool: { kind: 'auto', at: 'hand', anchor: [8, 136] },
  },
  lunge: {
    a: { hip: [76, 80], torso: 90, arm: HANG, leg: foot(100), legB: foot(44, 133), footB: -40 },
    b: { hip: [72, 106], torso: 88, arm: HANG, leg: foot(100), legB: foot(44, 133), footB: -40 },
    tool: { kind: 'auto', at: 'hand' },
  },
  lungeBar: {
    a: {
      hip: [76, 80],
      torso: 90,
      arm: barBack(90),
      leg: foot(100),
      legB: foot(44, 133),
      footB: -40,
    },
    b: {
      hip: [72, 106],
      torso: 88,
      arm: barBack(88),
      leg: foot(100),
      legB: foot(44, 133),
      footB: -40,
    },
    tool: { kind: 'barbell', at: 'hand' },
  },
  stepUp: {
    a: { hip: [80, 88], torso: 85, arm: HANG, leg: foot(105, 114), legB: foot(56) },
    b: { hip: [103, 50], torso: 90, arm: HANG, leg: foot(105, 114), legB: at(94, 98) },
    props: ['M88 142 V117 H138 V142'],
    tool: { kind: 'auto', at: 'hand' },
    viewBox: TALL,
  },
  bulgarian: {
    a: { hip: [82, 80], torso: 88, arm: HANG, leg: foot(100), legB: at(40, 106), footB: -160 },
    b: { hip: [74, 104], torso: 80, arm: HANG, leg: foot(100), legB: at(40, 106), footB: -160 },
    props: ['M6 111 H46', 'M26 111 V142'],
    tool: { kind: 'auto', at: 'hand' },
  },
  hipThrust: {
    a: { hip: [75, 124], torso: 148, arm: at(74, 117, -1), leg: foot(108) },
    b: { hip: [82, 101], torso: 176, arm: at(81, 95, -1), leg: foot(108) },
    props: ['M6 109 H46', 'M26 109 V142'],
    tool: { kind: 'auto', at: 'hip' },
  },
  gluteBridge: {
    a: { hip: [80, 134], torso: 178, head: 180, arm: at(80, 139), leg: foot(108) },
    b: { hip: [74, 115], torso: 212, head: 180, arm: at(80, 139), leg: foot(108) },
    tool: { kind: 'none', at: 'hip' },
  },
  kickback: {
    a: { hip: [78, 76], torso: 75, arm: at(114, 74, -1), leg: [-95, -95], legB: foot(82) },
    b: { hip: [78, 76], torso: 72, arm: at(114, 74, -1), leg: [-150, -150], legB: foot(82) },
    props: ['M118 40 V142'],
    tool: { kind: 'cable', at: 'ankle', anchor: [118, 138] },
  },
  legExtension: {
    a: { hip: [55, 106], torso: 95, arm: [-80, -40], leg: [0, -95] },
    b: { hip: [55, 106], torso: 95, arm: [-80, -40], leg: [0, -5] },
    props: SEAT,
    tool: { kind: 'pad', at: 'ankle', anchor: [70, 140] },
  },
  legCurlSeated: {
    a: { hip: [55, 106], torso: 95, arm: [-80, -40], leg: [0, -5] },
    b: { hip: [55, 106], torso: 95, arm: [-80, -40], leg: [0, -120] },
    props: [...SEAT, 'M80 98 H100'],
    tool: { kind: 'pad', at: 'ankle' },
  },
  legCurlLying: {
    a: { hip: [80, 101], torso: 180, arm: at(24, 110, -1), leg: [0, 0], foot: -90 },
    b: { hip: [80, 101], torso: 180, arm: at(24, 110, -1), leg: [0, 110], foot: 20 },
    props: ['M18 108 H118', 'M30 108 V142', 'M106 108 V142'],
    tool: { kind: 'pad', at: 'ankle' },
  },
  nordic: {
    a: { hip: [70, 105], torso: 90, arm: [-80, -60], leg: foot(40, 136) },
    b: { hip: [95, 117], torso: 38, arm: [-60, -50], leg: foot(40, 136) },
    props: ['M54 141 H90'],
    tool: { kind: 'pad', at: 'ankle' },
  },
  abduction: {
    view: 'front',
    a: { hip: [80, 75], torso: 90, arm: [-95, -95], leg: [-90, -90], legB: foot(74) },
    b: { hip: [80, 75], torso: 92, arm: [-95, -95], leg: [-58, -58], legB: foot(74) },
    tool: { kind: 'auto', at: 'knee', anchor: [14, 140], single: true },
  },
  lateralWalk: {
    view: 'front',
    a: { hip: [80, 80], torso: 90, arm: [-100, -60], leg: at(92, 139, -1) },
    b: { hip: [80, 82], torso: 90, arm: [-100, -60], leg: at(102, 139, -1) },
    tool: { kind: 'band', at: 'knee' },
  },
  calf: {
    a: { hip: [78, 75], torso: 90, arm: HANG, leg: HANG, legB: [-95, -160], foot: 0 },
    b: { hip: [78, 69], torso: 90, arm: HANG, leg: HANG, legB: [-95, -160], foot: -42 },
    tool: { kind: 'auto', at: 'hand' },
    focus: ['shin'],
  },
  calfMachine: {
    a: { hip: [78, 75], torso: 90, arm: [-60, 100], leg: HANG, foot: 0 },
    b: { hip: [78, 69], torso: 90, arm: [-60, 100], leg: HANG, foot: -42 },
    tool: { kind: 'pad', at: 'shoulder' },
    focus: ['shin'],
  },
  calfSeated: {
    a: { hip: [60, 108], torso: 90, arm: [-70, -10], leg: [0, -90], foot: 0 },
    b: { hip: [60, 108], torso: 90, arm: [-70, -10], leg: [7, -90], foot: -40 },
    props: ['M40 114 H76', 'M58 114 V142'],
    tool: { kind: 'pad', at: 'knee' },
    focus: ['shin'],
  },
  benchPress: {
    a: lying(at(56, 100)),
    b: lying(at(56, 66)),
    props: BENCH,
    tool: { kind: 'auto', at: 'hand' },
  },
  flyLying: {
    a: lying(at(52, 130)),
    b: lying(at(55, 68)),
    props: BENCH,
    tool: { kind: 'auto', at: 'hand' },
  },
  inclinePress: {
    a: { hip: [94, 112], torso: 150, arm: at(64, 86), leg: foot(122) },
    b: { hip: [94, 112], torso: 150, arm: at(62, 52), leg: foot(122) },
    props: ['M100 119 L56 96', 'M80 117 V142', 'M98 119 H112'],
    tool: { kind: 'auto', at: 'hand' },
  },
  chestPress: {
    a: { hip: [56, 106], torso: 92, arm: at(72, 70, -1), leg: [0, -90] },
    b: { hip: [56, 106], torso: 92, arm: at(96, 68, -1), leg: [0, -90] },
    props: SEAT,
    tool: { kind: 'lever', at: 'hand', anchor: [48, 18] },
  },
  pushUp: {
    a: { hip: [68, 114], torso: 12, arm: at(108, 139, -1), leg: foot(6, 133), foot: -95 },
    b: { hip: [68, 124], torso: 4, arm: at(108, 139, -1), leg: foot(6, 133), foot: -95 },
    tool: { kind: 'none', at: 'hand' },
  },
  kneePushUp: {
    a: { hip: [69, 122], torso: 15, arm: at(108, 139, -1), leg: at(16, 122) },
    b: { hip: [72, 130], torso: 5, arm: at(108, 139, -1), leg: at(16, 122) },
    tool: { kind: 'none', at: 'hand' },
  },
  shoulderPress: {
    a: { hip: [74, 108], torso: 90, arm: at(76, 64), leg: [0, -90] },
    b: { hip: [74, 108], torso: 90, arm: at(76, 28), leg: [0, -90] },
    props: ['M56 114 H96', 'M76 114 V142', 'M60 114 L58 52'],
    tool: { kind: 'auto', at: 'hand', anchor: [36, 60] },
  },
  militaryPress: {
    a: { hip: [79, 76], torso: 90, arm: at(82, 34), leg: foot(80) },
    b: { hip: [79, 76], torso: 90, arm: at(81, -4), leg: foot(80) },
    tool: { kind: 'auto', at: 'hand' },
    viewBox: TALL,
  },
  fly: {
    view: 'front',
    a: { hip: [80, 78], torso: 90, arm: at(130, 46), leg: foot(88) },
    b: { hip: [80, 78], torso: 90, arm: at(94, 66), leg: foot(88) },
    tool: { kind: 'auto', at: 'hand', anchor: [150, 10] },
  },
  reverseFly: {
    view: 'front',
    a: { hip: [80, 78], torso: 90, arm: at(94, 66), leg: foot(88) },
    b: { hip: [80, 78], torso: 90, arm: at(130, 46), leg: foot(88) },
    tool: { kind: 'lever', at: 'hand', anchor: [88, 14] },
  },
  rowSeated: {
    a: { hip: [58, 110], torso: 80, arm: at(102, 76), leg: at(108, 114) },
    b: { hip: [58, 110], torso: 98, arm: at(64, 86, -1), leg: at(108, 114) },
    props: ['M36 116 H76', 'M56 116 V142', 'M118 96 V132'],
    tool: { kind: 'auto', at: 'hand', anchor: [150, 112] },
  },
  rowMachine: {
    a: { hip: [58, 106], torso: 90, arm: [0, 0], leg: [0, -90] },
    b: { hip: [58, 106], torso: 90, arm: [-150, 0], leg: [0, -90] },
    props: [...SEAT.slice(0, 2), 'M80 56 V96'],
    tool: { kind: 'lever', at: 'hand', anchor: [104, 136] },
  },
  rowDumbbell: {
    a: {
      hip: [58, 88],
      torso: 8,
      arm: HANG,
      armB: at(100, 121),
      leg: foot(60),
      legB: at(27, 121),
    },
    b: {
      hip: [58, 88],
      torso: 10,
      arm: [-210, -90],
      armB: at(100, 121),
      leg: foot(60),
      legB: at(27, 121),
    },
    props: ['M20 124 H112', 'M30 124 V142', 'M102 124 V142'],
    tool: { kind: 'auto', at: 'hand' },
  },
  rowBarbell: {
    a: { hip: [60, 80], torso: 15, arm: HANG, leg: foot(80) },
    b: { hip: [60, 80], torso: 18, arm: [-200, -90], leg: foot(80) },
    tool: { kind: 'auto', at: 'hand' },
  },
  facePull: {
    a: { hip: [79, 76], torso: 92, arm: at(118, 30), leg: foot(80) },
    b: { hip: [79, 76], torso: 95, arm: at(86, 25), leg: foot(80) },
    tool: { kind: 'cable', at: 'hand', anchor: [156, 28] },
  },
  pulldown: {
    a: { hip: [66, 106], torso: 95, arm: at(76, 24), leg: [0, -90] },
    b: { hip: [66, 106], torso: 100, arm: at(72, 58, -1), leg: [0, -90] },
    props: SEAT.slice(0, 2).concat('M92 98 H108'),
    tool: { kind: 'cable', at: 'hand', anchor: [74, -16] },
    viewBox: TALL,
  },
  pullUp: {
    a: { hip: [80, 94], torso: 92, arm: at(84, 12, -1), leg: [-70, -155], foot: -170 },
    b: { hip: [82, 70], torso: 92, arm: at(84, 12, -1), leg: [-70, -155], foot: -170 },
    props: BAR_TOP,
    tool: { kind: 'none', at: 'hand' },
  },
  assistedPullUp: {
    a: { hip: [80, 94], torso: 92, arm: at(84, 12, -1), leg: [-85, -175] },
    b: { hip: [82, 70], torso: 92, arm: at(84, 12, -1), leg: [-85, -175] },
    props: BAR_TOP,
    tool: { kind: 'pad', at: 'knee' },
  },
  lateralRaise: {
    view: 'front',
    a: { hip: [80, 76], torso: 90, arm: [-84, -86], leg: foot(86) },
    b: { hip: [80, 76], torso: 90, arm: [-2, 4], leg: foot(86) },
    tool: { kind: 'auto', at: 'hand', anchor: [24, 140] },
  },
  curl: {
    a: { hip: [79, 76], torso: 90, arm: [-88, -88], leg: foot(80) },
    b: { hip: [79, 76], torso: 90, arm: [-82, 75], leg: foot(80) },
    tool: { kind: 'auto', at: 'hand', anchor: [112, 140] },
  },
  pushdown: {
    a: { hip: [77, 76], torso: 82, arm: [-95, 35], leg: foot(80) },
    b: { hip: [77, 76], torso: 82, arm: [-95, -88], leg: foot(80) },
    tool: { kind: 'cable', at: 'hand', anchor: [104, -14] },
    viewBox: TALL,
  },
  overheadExtension: {
    a: { hip: [79, 76], torso: 90, arm: [95, -120], leg: foot(80) },
    b: { hip: [79, 76], torso: 90, arm: [95, 92], leg: foot(80) },
    tool: { kind: 'auto', at: 'hand' },
    viewBox: TALL,
  },
  skullCrusher: {
    a: lying([100, 200]),
    b: lying([100, 95]),
    props: BENCH,
    tool: { kind: 'auto', at: 'hand' },
  },
  dips: {
    a: { hip: [82, 70], torso: 88, arm: at(84, 72, -1), leg: [-80, 170] },
    b: { hip: [76, 92], torso: 80, arm: at(84, 72, -1), leg: [-80, 170] },
    props: ['M58 76 H112', 'M104 76 V142'],
    tool: { kind: 'none', at: 'hand' },
  },
  plank: {
    a: { hip: [68, 123], torso: 8, arm: [-90, 0], leg: foot(6, 134), foot: -95 },
    b: { hip: [68, 121], torso: 9, arm: [-90, 0], leg: foot(6, 134), foot: -95 },
    tool: { kind: 'none', at: 'hand' },
    focus: ['torso'],
  },
  sidePlank: {
    a: { hip: [68, 128], torso: 16, arm: [-90, 0], leg: foot(6, 134), foot: -95 },
    b: { hip: [68, 118], torso: 2, arm: [-90, 0], leg: foot(6, 134), foot: -95 },
    tool: { kind: 'none', at: 'hand' },
    focus: ['torso'],
  },
  crunchMachine: {
    a: { hip: [58, 106], torso: 95, arm: [-60, 115], leg: [0, -90] },
    b: { hip: [58, 106], torso: 55, arm: [-100, 75], leg: [0, -90] },
    props: SEAT.slice(0, 2),
    tool: { kind: 'pad', at: 'hand' },
  },
  cableCrunch: {
    a: { hip: [78, 106], torso: 85, arm: [50, 160], leg: foot(47, 136), foot: 180 },
    b: { hip: [74, 108], torso: 25, arm: [-10, 100], leg: foot(47, 136), foot: 180 },
    tool: { kind: 'cable', at: 'hand', anchor: [112, -14] },
    viewBox: TALL,
  },
  woodchopper: {
    view: 'front',
    a: { hip: [80, 75], torso: 95, arm: at(122, 30), armB: at(120, 33), leg: foot(90) },
    b: { hip: [80, 75], torso: 80, arm: at(54, 108), armB: at(56, 106), leg: foot(90) },
    tool: { kind: 'cable', at: 'hand', anchor: [154, 8], single: true },
  },
  legRaise: {
    a: { hip: [80, 80], torso: 90, arm: at(80, -2), leg: [-75, -80] },
    b: { hip: [80, 80], torso: 90, arm: at(80, -2), leg: [-5, -10] },
    props: BAR_HIGH,
    viewBox: TALL,
    tool: { kind: 'none', at: 'hand' },
  },
} satisfies Record<string, Motion>

export type MotionId = keyof typeof MOTIONS

/** Postura de cada ejercicio del catálogo; el equipo se toma del ejercicio salvo que se indique */
export const EXERCISE_MOTION: Record<string, { motion: MotionId; tool?: Partial<Tool> }> = {
  'prensa-de-piernas': { motion: 'legPress' },
  'sentadilla-hack-en-maquina': { motion: 'squat', tool: { kind: 'pad', at: 'shoulder' } },
  'sentadilla-goblet': { motion: 'goblet' },
  'sentadilla-con-barra': { motion: 'squat' },
  'peso-muerto-rumano-con-mancuernas': { motion: 'hinge' },
  'peso-muerto-con-barra': { motion: 'hinge' },
  'peso-muerto-con-kettlebell': { motion: 'hinge' },
  'pull-through-en-polea': { motion: 'hinge' },
  'zancadas-con-mancuernas': { motion: 'lunge' },
  'zancada-inversa-en-smith': { motion: 'lungeBar' },
  'step-up-con-mancuernas': { motion: 'stepUp' },
  'sentadilla-bulgara-con-mancuernas': { motion: 'bulgarian' },
  'hip-thrust-con-barra': { motion: 'hipThrust' },
  'hip-thrust-en-maquina': { motion: 'hipThrust', tool: { kind: 'pad' } },
  'puente-de-gluteos': { motion: 'gluteBridge' },
  'patada-de-gluteo-en-polea': { motion: 'kickback' },
  'extension-de-cuadriceps-en-maquina': { motion: 'legExtension' },
  'extension-de-rodilla-en-polea': { motion: 'legExtension', tool: { kind: 'cable' } },
  'extension-de-rodilla-con-banda': { motion: 'legExtension', tool: { kind: 'band' } },
  'curl-femoral-sentado-en-maquina': { motion: 'legCurlSeated' },
  'curl-femoral-acostado-en-maquina': { motion: 'legCurlLying' },
  'curl-nordico': { motion: 'nordic' },
  'abduccion-de-cadera-en-maquina': { motion: 'abduction', tool: { kind: 'pad' } },
  'abduccion-de-cadera-en-polea': { motion: 'abduction', tool: { at: 'ankle' } },
  'caminata-lateral-con-banda': { motion: 'lateralWalk' },
  'elevacion-de-talones-de-pie-en-maquina': { motion: 'calfMachine' },
  'elevacion-de-talones-sentado-en-maquina': { motion: 'calfSeated' },
  'elevacion-de-talones-a-una-pierna-con-mancuerna': { motion: 'calf' },
  'press-de-banca-con-barra': { motion: 'benchPress' },
  'press-de-banca-con-mancuernas': { motion: 'benchPress' },
  'press-de-pecho-en-maquina': { motion: 'chestPress' },
  'flexiones-con-rodillas-apoyadas': { motion: 'kneePushUp' },
  flexiones: { motion: 'pushUp' },
  'press-inclinado-con-mancuernas': { motion: 'inclinePress' },
  'press-de-hombros-con-mancuernas-sentado': { motion: 'shoulderPress' },
  'press-de-hombros-en-maquina': { motion: 'shoulderPress' },
  'press-militar-con-barra': { motion: 'militaryPress' },
  'pec-deck-en-maquina': { motion: 'fly', tool: { anchor: [88, 14] } },
  'cruce-de-poleas': { motion: 'fly' },
  'aperturas-con-mancuernas': { motion: 'flyLying' },
  'remo-sentado-en-maquina': { motion: 'rowMachine' },
  'remo-en-polea-baja': { motion: 'rowSeated' },
  'remo-con-mancuerna-a-una-mano': { motion: 'rowDumbbell' },
  'remo-con-barra': { motion: 'rowBarbell' },
  'face-pull-en-polea': { motion: 'facePull' },
  'jalon-al-pecho-en-polea': { motion: 'pulldown' },
  'jalon-agarre-cerrado-en-polea': { motion: 'pulldown' },
  'dominadas-asistidas-en-maquina': { motion: 'assistedPullUp' },
  dominadas: { motion: 'pullUp' },
  'elevaciones-laterales-con-mancuernas': { motion: 'lateralRaise' },
  'elevaciones-laterales-en-polea': { motion: 'lateralRaise' },
  'elevaciones-laterales-en-maquina': {
    motion: 'lateralRaise',
    tool: { kind: 'pad', at: 'elbow' },
  },
  'curl-de-biceps-con-barra': { motion: 'curl' },
  'curl-alterno-con-mancuernas': { motion: 'curl' },
  'curl-martillo-con-mancuernas': { motion: 'curl' },
  'curl-de-biceps-en-polea': { motion: 'curl' },
  'extension-de-triceps-en-polea-con-cuerda': { motion: 'pushdown' },
  'extension-de-triceps-en-polea-con-barra': { motion: 'pushdown' },
  'extension-de-triceps-sobre-la-cabeza-con-mancuerna': { motion: 'overheadExtension' },
  'press-frances-con-barra-z': { motion: 'skullCrusher' },
  'fondos-en-paralelas': { motion: 'dips' },
  plancha: { motion: 'plank' },
  'plancha-lateral': { motion: 'sidePlank' },
  'crunch-abdominal-en-maquina': { motion: 'crunchMachine' },
  'crunch-en-polea-alta': { motion: 'cableCrunch' },
  'lenador-en-polea': { motion: 'woodchopper' },
  'elevacion-de-piernas-colgado': { motion: 'legRaise' },
  'pajaros-en-maquina': { motion: 'reverseFly' },
}

const AUTO: Record<Equipment, ToolKind> = {
  barbell: 'barbell',
  dumbbell: 'dumbbell',
  kettlebell: 'kettlebell',
  cable: 'cable',
  band: 'band',
  machine: 'lever',
  bodyweight: 'none',
}

/** Postura y equipo listos para dibujar; undefined si el ejercicio no tiene animación */
export function motionFor(e: Exercise): ResolvedMotion | undefined {
  const entry = EXERCISE_MOTION[e.id]
  if (!entry) return undefined
  const m: Motion = MOTIONS[entry.motion]
  const tool = { ...m.tool, ...entry.tool }
  return { ...m, tool: { ...tool, kind: tool.kind === 'auto' ? AUTO[e.equipment] : tool.kind } }
}
