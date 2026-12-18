import { describe, expect, it } from 'vitest'
import { lerpPose, solve, type Vec } from '../domain/skeleton'
import { catalog } from './catalog'
import { EXERCISE_MOTION, MOTIONS, motionFor, VIEWBOX } from './motions'

const FLOOR = 143
const HEAD_R = 8

describe('animaciones', () => {
  it('todo ejercicio del catálogo tiene animación', () => {
    expect(catalog.filter((e) => !motionFor(e)).map((e) => e.id)).toEqual([])
  })

  it('no hay entradas para ejercicios que no existen', () => {
    const ids = new Set(catalog.map((e) => e.id))
    expect(Object.keys(EXERCISE_MOTION).filter((id) => !ids.has(id))).toEqual([])
  })

  it.each(Object.entries(MOTIONS))('%s entra en el cuadro y no atraviesa el piso', (_, m) => {
    const [vx, vy, vw, vh] = (('viewBox' in m && m.viewBox) || VIEWBOX).split(' ').map(Number) as [
      number,
      number,
      number,
      number,
    ]
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const s = solve(lerpPose(m.a, m.b, t), 'view' in m ? m.view : 'side')
      const points: Vec[] = [
        s.hip,
        s.shoulder,
        ...[s.arm, s.armB, s.leg, s.legB].flatMap((c) => c.points),
        s.leg.toe,
        s.legB.toe,
      ]
      for (const [x, y] of points) {
        expect(x).toBeGreaterThanOrEqual(vx)
        expect(x).toBeLessThanOrEqual(vx + vw)
        expect(y).toBeLessThanOrEqual(FLOOR + 1.5)
      }
      expect(s.head[1] - HEAD_R).toBeGreaterThanOrEqual(vy)
      expect(s.head[1] + HEAD_R).toBeLessThanOrEqual(vy + vh)
    }
  })
})
