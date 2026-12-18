import { describe, expect, it } from 'vitest'
import { cycle, lerpPose, SEG, solve, solveLimb, type Pose } from './skeleton'

const dist = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!)

const stand: Pose = { hip: [78, 75], torso: 90, arm: [-90, -90], leg: [-90, -90] }

describe('skeleton', () => {
  it('de pie: hombro arriba de la cadera y tobillo abajo', () => {
    const s = solve(stand)
    expect(s.shoulder[0]).toBeCloseTo(78)
    expect(s.shoulder[1]).toBeCloseTo(35)
    expect(s.leg.points[2][1]).toBeCloseTo(75 + SEG.thigh + SEG.shin)
  })

  it('la cinemática inversa llega al punto y respeta los largos', () => {
    const [u, l] = solveLimb([0, 0], { to: [30, 40], bend: 1 }, SEG.thigh, SEG.shin)
    const s = solve({ ...stand, hip: [0, 0], leg: [u, l] })
    expect(dist(s.leg.points[2], [30, 40])).toBeLessThan(1e-6)
    expect(dist(s.leg.points[0], s.leg.points[1])).toBeCloseTo(SEG.thigh)
  })

  it('el sentido de flexión elige de qué lado queda la rodilla', () => {
    const fwd = solve({ ...stand, hip: [50, 100], leg: { to: [80, 139], bend: 1 } })
    const back = solve({ ...stand, hip: [50, 100], leg: { to: [80, 139], bend: -1 } })
    expect(fwd.leg.points[1][1]).toBeLessThan(back.leg.points[1][1])
  })

  it('fuera de alcance estira el miembro hacia el punto', () => {
    const [u, l] = solveLimb([0, 0], { to: [200, 0], bend: 1 }, 10, 10)
    expect(u).toBeCloseTo(0)
    expect(l).toBeCloseTo(0)
  })

  it('al interpolar, un pie apoyado queda en el mismo lugar', () => {
    const foot = { to: [80, 139] as const, bend: 1 as const }
    const a: Pose = { ...stand, hip: [79, 77], leg: foot }
    const b: Pose = { ...stand, hip: [57, 106], torso: 48, leg: foot }
    for (const t of [0, 0.3, 0.7, 1]) {
      expect(dist(solve(lerpPose(a, b, t)).leg.points[2], [80, 139])).toBeLessThan(1e-6)
    }
  })

  it('de frente espeja el lado lejano', () => {
    const s = solve({ ...stand, arm: [-60, -60] }, 'front')
    expect(s.arm.points[2][0] - 78).toBeCloseTo(78 - s.armB.points[2][0])
  })

  it('cycle va de 0 a 1 y vuelve', () => {
    expect(cycle(0)).toBe(0)
    expect(cycle(0.45)).toBe(1)
    expect(cycle(0.95)).toBe(0)
    expect(cycle(1.45)).toBe(1)
  })
})
