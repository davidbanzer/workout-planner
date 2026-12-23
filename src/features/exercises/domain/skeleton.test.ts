import { describe, expect, it } from 'vitest'
import { cycle, len, lerpPose, reach, SEG, solve, sub, type Pose, type Vec } from './skeleton'

const dist = (a: Vec, b: Vec) => len(sub(a, b))
const stand: Pose = { hip: [0, 67, 0], torso: 90, arm: [-90, -90, 0, 0], leg: [-90, -90, 0, 0] }

describe('skeleton', () => {
  it('de pie: hombros arriba de la cadera, tobillos abajo y cada lado en su lugar', () => {
    const s = solve(stand)
    expect(s.chest.origin[1]).toBeCloseTo(67 + SEG.waist + SEG.chest)
    expect(s.leg.points[2][1]).toBeCloseTo(67 - SEG.thigh - SEG.shin)
    expect(s.arm.points[0][2]).toBeCloseTo(SEG.shoulder)
    expect(s.armB.points[0][2]).toBeCloseTo(-SEG.shoulder)
  })

  it('la cinemática inversa llega al punto y respeta los largos', () => {
    const to: Vec = [30, 20, 10]
    const [o, m, e] = reach([0, 0, 0], to, [0, 1, 0], SEG.upper, SEG.fore).points
    expect(dist(e, to)).toBeLessThan(1e-6)
    expect(dist(o, m)).toBeCloseTo(SEG.upper)
    expect(dist(m, e)).toBeCloseTo(SEG.fore)
  })

  it('el polo elige de qué lado queda la articulación', () => {
    const knee = (pole: Vec) => reach([0, 0, 0], [0, -40, 0], pole, 30, 30).points[1][0]
    expect(knee([1, 0, 0])).toBeGreaterThan(0)
    expect(knee([-1, 0, 0])).toBeLessThan(0)
  })

  it('fuera de alcance estira el miembro hacia el punto', () => {
    const [, m, e] = reach([0, 0, 0], [200, 0, 0], [0, 1, 0], 10, 10).points
    expect(dist(m, [10, 0, 0])).toBeLessThan(1e-6)
    expect(dist(e, [20, 0, 0])).toBeLessThan(1e-6)
  })

  it('al interpolar, un pie apoyado queda en el mismo lugar', () => {
    const leg = { to: [5, 4, 9], pole: [1, 0, 0] } as const
    const a: Pose = { ...stand, hip: [0, 66, 0], leg }
    const b: Pose = { ...stand, hip: [-20, 34, 0], torso: 50, leg }
    for (const t of [0, 0.3, 0.7, 1])
      expect(dist(solve(lerpPose(a, b, t)).leg.points[2], leg.to)).toBeLessThan(1e-6)
  })

  it('el lado izquierdo espeja al derecho', () => {
    const s = solve({ ...stand, arm: [-60, -20, 40, 30] })
    const [x, y, z] = s.arm.points[2]
    expect(dist(s.armB.points[2], [x, y, -z])).toBeLessThan(1e-6)
  })

  it('cycle va de 0 a 1 y vuelve', () => {
    expect(cycle(0)).toBe(0)
    expect(cycle(0.45)).toBe(1)
    expect(cycle(0.95)).toBe(0)
    expect(cycle(1.45)).toBe(1)
  })
})
