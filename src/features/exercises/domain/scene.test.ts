import { describe, expect, it } from 'vitest'
import { fit, paintOrder, projector, type Prim } from './scene'
import type { Vec } from './skeleton'

const rod = (a: Vec, b: Vec): Prim => ({ kind: 'rod', tone: 'body', a, b, ra: 2, rb: 2 })
const box = (c: Vec, half: Vec): Prim => ({
  kind: 'box',
  tone: 'pad',
  c,
  half: [
    [half[0], 0, 0],
    [0, half[1], 0],
    [0, 0, half[2]],
  ],
})
/** Se pinta después lo que está más cerca de la cámara */
const paintedLast = (a: Prim, b: Prim, yaw: number) => {
  const order = [paintOrder([a, b], { yaw, pitch: 10 }), paintOrder([b, a], { yaw, pitch: 10 })]
  return order.map((o) => (o[1] === a ? 'a' : 'b')).join('')
}

describe('scene', () => {
  it('de costado gana su lado derecho; del otro lado, el izquierdo', () => {
    const right = rod([0, 0, 10], [0, 40, 10])
    const left = rod([-10, 20, -10], [10, 20, -10])
    expect(paintedLast(right, left, 0)).toBe('aa')
    expect(paintedLast(right, left, 180)).toBe('bb')
  })

  it('decide por donde se cruzan, no por el centro de cada pieza', () => {
    // El centro de `long` está más cerca, pero en el cruce pasa por detrás
    const long = rod([-20, 20, -20], [80, 20, 80])
    const post = rod([-10, 0, 0], [-10, 40, 0])
    expect(paintedLast(post, long, 0)).toBe('aa')
  })

  it('quien está sentado tapa el asiento, aunque el asiento sea más grande', () => {
    const seat = box([0, 0, 0], [30, 3, 30])
    const thigh = rod([-5, 8, -10], [20, 8, -10])
    expect(paintedLast(thigh, seat, 40)).toBe('aa')
  })

  it('el encuadre contiene la escena y mantiene la proporción', () => {
    const camera = { yaw: 35, pitch: 14 }
    const [x, y, w, h] = fit([rod([0, 0, 0], [50, 90, 20])], camera, 1.07)
    expect(w / h).toBeCloseTo(1.07)
    for (const p of [[0, 0, 0] as Vec, [50, 90, 20] as Vec]) {
      const [px, py] = projector(camera)(p)
      expect(px).toBeGreaterThan(x)
      expect(px).toBeLessThan(x + w)
      expect(py).toBeGreaterThan(y)
      expect(py).toBeLessThan(y + h)
    }
  })
})
