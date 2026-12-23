import { describe, expect, it } from 'vitest'
import { len, lerpPose, solve, sub, type Limb, type Vec } from '../domain/skeleton'
import { catalog } from './catalog'
import { MOTIONS } from './motions'

describe('animaciones', () => {
  it('hay una por ejercicio del catálogo y ninguna de más', () => {
    expect(Object.keys(MOTIONS).sort()).toEqual(catalog.map((e) => e.id).sort())
  })

  it('las máquinas y poleas muestran dónde agarrar o apoyarse', () => {
    const missing = catalog
      .filter((e) => e.equipment === 'machine' || e.equipment === 'cable')
      .filter((e) => {
        const m = MOTIONS[e.id]!
        return !m.gear?.(solve(m.a), 0).some((p) => p.tone === 'touch')
      })
    expect(missing.map((e) => e.id)).toEqual([])
  })

  it.each(Object.entries(MOTIONS))('%s: sobre el piso y con manos y pies en su apoyo', (_, m) => {
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const s = solve(lerpPose(m.a, m.b, t))
      const limbs = [s.arm, s.armB, s.leg, s.legB]
      const points = [
        s.head,
        s.hip.origin,
        s.leg.toe,
        s.legB.toe,
        ...limbs.flatMap((c) => c.points),
      ]
      for (const [, y] of points) expect(y).toBeGreaterThanOrEqual(0)

      // Lo que queda apoyado todo el movimiento tiene que llegar a su punto
      const planted = (from: Limb, to: Limb, side: 1 | -1): Vec | undefined =>
        'to' in from && 'to' in to && len(sub(from.to, to.to)) < 0.01
          ? [from.to[0], from.to[1], from.to[2] * side]
          : undefined
      const goals = [
        planted(m.a.arm, m.b.arm, 1),
        planted(m.a.armB ?? m.a.arm, m.b.armB ?? m.b.arm, -1),
        planted(m.a.leg, m.b.leg, 1),
        planted(m.a.legB ?? m.a.leg, m.b.legB ?? m.b.leg, -1),
      ]
      goals.forEach((g, i) => {
        if (g) expect(len(sub(g, limbs[i]!.points[2])), `t=${t}, miembro ${i}`).toBeLessThan(1)
      })
    }
  })
})
