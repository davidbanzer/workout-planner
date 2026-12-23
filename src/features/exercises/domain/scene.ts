import { add, dot, scale, sub, type Vec } from './skeleton'

/** Qué es cada pieza: define su color */
export type Tone = 'body' | 'face' | 'frame' | 'pad' | 'weight' | 'touch' | 'cable'

/** Parte del cuerpo, para encenderla si trabaja en el ejercicio */
export type Part = 'chest' | 'waist' | 'hip' | 'shoulder' | 'upper' | 'fore' | 'thigh' | 'shin'

/** Piezas convexas con las que se arma todo: cuerpo, máquinas y pesas */
export type Prim = { tone: Tone; part?: Part } & (
  | { kind: 'rod'; a: Vec; b: Vec; ra: number; rb: number }
  /** Envolvente de esferas de radio r: el torso */
  | { kind: 'hull'; pts: Vec[]; r: number }
  /** Centro y medios ejes */
  | { kind: 'box'; c: Vec; half: readonly [Vec, Vec, Vec] }
  /** Disco de cara al eje z */
  | { kind: 'disc'; c: Vec; r: number; w: number }
)

/** Desde dónde se mira: 0 = de perfil (su derecha), 90 = de frente; pitch = altura de la cámara */
export interface Camera {
  yaw: number
  pitch: number
}
export type Point = readonly [x: number, y: number, depth: number]
export type Project = (v: Vec) => Point

/** Proyección ortográfica: x a la derecha, y hacia abajo (SVG), depth mayor = más cerca */
export function projector({ yaw, pitch }: Camera): Project {
  const [cy, sy] = [Math.cos((yaw * Math.PI) / 180), Math.sin((yaw * Math.PI) / 180)]
  const [cp, sp] = [Math.cos((pitch * Math.PI) / 180), Math.sin((pitch * Math.PI) / 180)]
  return ([x, y, z]) => {
    const near = x * sy + z * cy
    return [x * cy - z * sy, near * sp - y * cp, near * cp + y * sp]
  }
}

/** Dirección desde la escena hacia la cámara */
export function toCamera({ yaw, pitch }: Camera): Vec {
  const [y, p] = [(yaw * Math.PI) / 180, (pitch * Math.PI) / 180]
  return [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)]
}

/** Seis caras de una caja: centro y normal hacia afuera (sin normalizar) */
export const faces = (c: Vec, half: readonly [Vec, Vec, Vec]) =>
  half.flatMap((h, i) =>
    [1, -1].map((s) => {
      const n = scale(h, s)
      const [u, v] = half.filter((_, j) => j !== i) as [Vec, Vec]
      return { axis: i, n, at: add(c, n), u, v }
    }),
  )

const discHalf = (r: number, w: number): [Vec, Vec, Vec] => [
  [r, 0, 0],
  [0, r, 0],
  [0, 0, w],
]

export const ring = (c: Vec, r: number, n = 20): Vec[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]]
  })

const corners = (c: Vec, [u, v, w]: readonly [Vec, Vec, Vec]) =>
  [1, -1].flatMap((i) =>
    [1, -1].flatMap((j) =>
      [1, -1].map((k) => add(add(add(c, scale(u, i)), scale(v, j)), scale(w, k))),
    ),
  )

/** Esferas cuya envolvente es la pieza */
export function balls(p: Prim): { at: Vec; r: number }[] {
  switch (p.kind) {
    case 'rod':
      return [
        { at: p.a, r: p.ra },
        { at: p.b, r: p.rb },
      ]
    case 'hull':
      return p.pts.map((at) => ({ at, r: p.r }))
    case 'box':
      return corners(p.c, p.half).map((at) => ({ at, r: 0 }))
    case 'disc':
      return corners(p.c, discHalf(p.r, p.w)).map((at) => ({ at, r: 0 }))
  }
}

/** Punto más cercano entre dos segmentos en pantalla: distancia y qué tan adelante está `a` de `b` */
function cross(a: [Point, Point], b: [Point, Point]) {
  const mix = (s: [Point, Point], t: number) => s[0].map((v, i) => v + (s[1][i]! - v) * t)
  const near = (s: [Point, Point], p: number[]) => {
    const [dx, dy] = [s[1][0] - s[0][0], s[1][1] - s[0][1]]
    const l = dx * dx + dy * dy
    if (l < 1e-6) return 0.5
    return Math.min(1, Math.max(0, ((p[0]! - s[0][0]) * dx + (p[1]! - s[0][1]) * dy) / l))
  }
  let best = { gap: Infinity, front: 0 }
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    // Afina desde varios arranques alternando entre los dos segmentos
    let p = mix(a, t)
    let q = p
    for (let i = 0; i < 3; i++) {
      q = mix(b, near(b, p))
      p = mix(a, near(a, q))
    }
    const gap = Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!)
    if (gap < best.gap - 0.01) best = { gap, front: p[2]! - q[2]! }
  }
  return best
}

interface Item {
  prim: Prim
  balls: { at: Vec; r: number }[]
  pts: Point[]
  /** Contorno en pantalla */
  shape: Point[]
  box?: ReturnType<typeof faces>
  min: [number, number]
  max: [number, number]
  depth: number
}

/** Una pieza del todo afuera de una cara de la caja está delante si esa cara mira a la cámara */
function byFace(box: Item, other: Item, cam: Vec): number {
  for (const f of box.box!) {
    const facing = dot(f.n, cam)
    if (Math.abs(facing) < 1e-3) continue
    const size = Math.hypot(...f.n)
    const out = other.balls.every((b) => dot(sub(b.at, f.at), f.n) / size - b.r > -2.5)
    if (out) return Math.sign(facing)
  }
  return 0
}

/** true si sus siluetas no se tocan en pantalla: existe un eje que las separa */
function apart(a: Item, b: Item): boolean {
  const gap = (nx: number, ny: number) => {
    const span = (i: Item) => {
      let [lo, hi] = [Infinity, -Infinity]
      i.pts.forEach((p, k) => {
        const d = p[0] * nx + p[1] * ny
        lo = Math.min(lo, d - i.balls[k]!.r)
        hi = Math.max(hi, d + i.balls[k]!.r)
      })
      return [lo, hi] as const
    }
    const [x, y] = [span(a), span(b)]
    return x[0] > y[1] || y[0] > x[1]
  }
  return [a, b].some((i) =>
    i.shape.some((p, k) => {
      const q = i.shape[(k + 1) % i.shape.length]!
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]]
      const l = Math.hypot(dx, dy)
      return l > 0.01 && (gap(-dy / l, dx / l) || gap(dx / l, dy / l))
    }),
  )
}

const WEAK = 0.1

/** Positivo si `a` va delante de `b`, negativo si va detrás, 0 si no se tapan. Chico si es dudoso */
function inFront(a: Item, b: Item, cam: Vec): number {
  if (a.min[0] > b.max[0] || b.min[0] > a.max[0]) return 0
  if (a.min[1] > b.max[1] || b.min[1] > a.max[1]) return 0
  if (apart(a, b)) return 0
  if (b.box) {
    const s = byFace(b, a, cam)
    if (s) return s
  }
  if (a.box) {
    const s = -byFace(a, b, cam)
    if (s) return s
  }
  const byDepth = WEAK * Math.sign(a.depth - b.depth)
  if (a.box || b.box) return byDepth
  let best = { gap: Infinity, front: 0 }
  for (const s of edges(a))
    for (const o of edges(b)) {
      const c = cross(s, o)
      if (c.gap < best.gap - 0.01) best = c
    }
  // Piezas unidas por una articulación: decide el centro
  return Math.abs(best.front) < 1 ? byDepth : Math.sign(best.front)
}

/** Segmentos que representan a la pieza al comparar cuál va delante */
function edges(i: Item): [Point, Point][] {
  const n = i.pts.length
  if (n === 2) return [[i.pts[0]!, i.pts[1]!]]
  return i.pts.map((p, k) => [p, i.pts[(k + 1) % n]!])
}

function toItems(prims: Prim[], camera: Camera): Item[] {
  const project = projector(camera)
  return prims
    .map((prim): Item => {
      const bs = balls(prim)
      const pts = bs.map((b) => project(b.at))
      return {
        prim,
        balls: bs,
        pts,
        shape: outline(pts),
        box:
          prim.kind === 'box'
            ? faces(prim.c, prim.half)
            : prim.kind === 'disc'
              ? faces(prim.c, discHalf(prim.r, prim.w))
              : undefined,
        min: [
          Math.min(...pts.map((q, i) => q[0] - bs[i]!.r)),
          Math.min(...pts.map((q, i) => q[1] - bs[i]!.r)),
        ],
        max: [
          Math.max(...pts.map((q, i) => q[0] + bs[i]!.r)),
          Math.max(...pts.map((q, i) => q[1] + bs[i]!.r)),
        ],
        depth: pts.reduce((s, q) => s + q[2], 0) / pts.length,
      }
    })
    .sort((a, b) => a.depth - b.depth)
}

/** Ordena las piezas de atrás hacia adelante para pintarlas una sobre otra */
export function paintOrder(prims: Prim[], camera: Camera): Prim[] {
  const cam = toCamera(camera)
  const items = toItems(prims, camera)
  // Se pinta siempre la pieza que menos espera a otras;
  // si dos piezas se tapan mutuamente, cede la relación más dudosa
  const waits = items.map(() => new Map<number, number>())
  const debt = items.map(() => 0)
  const before = (i: number, j: number, w: number) => {
    waits[j]!.set(i, w)
    debt[i]! += w
  }
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++) {
      const f = inFront(items[i]!, items[j]!, cam)
      if (f > 0) before(i, j, f)
      else if (f < 0) before(j, i, -f)
    }
  const left = new Set(items.keys())
  const out: Prim[] = []
  while (left.size) {
    let next = -1
    for (const i of left) if (next < 0 || debt[i]! < debt[next]! - 1e-6) next = i
    left.delete(next)
    out.push(items[next]!.prim)
    waits[next]!.forEach((w, i) => (debt[i]! -= w))
  }
  return out
}

/** Contorno convexo de puntos en pantalla */
export function outline(points: Point[]): Point[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const half = (list: Point[]) => {
    const h: Point[] = []
    for (const q of list) {
      while (h.length > 1) {
        const [a, b] = [h[h.length - 2]!, h[h.length - 1]!]
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break
        h.pop()
      }
      h.push(q)
    }
    return h.slice(0, -1)
  }
  return [...half(p), ...half(p.reverse())]
}

/** Recuadro [x, y, ancho, alto] con proporción fija donde entran todas las piezas */
export function fit(prims: Prim[], camera: Camera, aspect: number, pad = 5) {
  const project = projector(camera)
  const all = prims.flatMap(balls).map((b) => ({ p: project(b.at), r: b.r }))
  const edge = (i: 0 | 1, k: 1 | -1) => k * Math.max(...all.map(({ p, r }) => k * p[i] + r))
  const [x0, x1, y0, y1] = [edge(0, -1), edge(0, 1), edge(1, -1), edge(1, 1)]
  const w = Math.max(x1 - x0 + 2 * pad, (y1 - y0 + 2 * pad) * aspect)
  const h = w / aspect
  return [(x0 + x1 - w) / 2, (y0 + y1 - h) / 2, w, h] as const
}
