import { describe, it, expect } from 'vitest'
import { PATTERNS } from '../domain/types'
import { catalog } from './catalog'

describe('catalog', () => {
  it('ids are unique kebab-case', () => {
    const seen = new Set<string>()
    for (const { id } of catalog) {
      expect(id, `id inválido: ${id}`).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(seen.has(id), `id duplicado: ${id}`).toBe(false)
      seen.add(id)
    }
  })

  describe.each(PATTERNS)('pattern %s', (pattern) => {
    const items = catalog.filter((e) => e.pattern === pattern)

    it('has >= 3 exercises', () => {
      expect(items.length, `${pattern}: ${items.length} ejercicios`).toBeGreaterThanOrEqual(3)
    })
    it('has >= 2 distinct equipment', () => {
      expect(
        new Set(items.map((e) => e.equipment)).size,
        `${pattern}: poco equipamiento`,
      ).toBeGreaterThanOrEqual(2)
    })
    it('has >= 2 beginner exercises', () => {
      const n = items.filter((e) => e.minLevel === 'beginner').length
      expect(n, `${pattern}: ${n} principiante`).toBeGreaterThanOrEqual(2)
    })
  })

  describe.each(catalog.map((e) => [e.id, e] as const))('%s', (id, ex) => {
    it('has an alternative (same pattern, shared primary muscle)', () => {
      const alts = catalog.filter(
        (o) =>
          o.id !== id &&
          o.pattern === ex.pattern &&
          o.primaryMuscles.some((m) => ex.primaryMuscles.includes(m)),
      )
      expect(alts.length, `${id} sin alternativas`).toBeGreaterThanOrEqual(1)
    })
    it('has exactly 3 cues, non-empty, <= 70 chars', () => {
      expect(ex.cues).toHaveLength(3)
      for (const c of ex.cues) {
        expect(c.trim().length, `${id}: cue vacío`).toBeGreaterThan(0)
        expect(c.length, `${id}: cue largo (${c.length}): ${c}`).toBeLessThanOrEqual(70)
      }
    })
    it('explica cómo preparar la máquina o la polea, y solo eso', () => {
      const needs = ex.equipment === 'machine' || ex.equipment === 'cable'
      expect(ex.setup ?? []).toHaveLength(needs ? 3 : 0)
      for (const step of ex.setup ?? []) expect(step.length, step).toBeLessThanOrEqual(90)
    })
    it('has valid muscles', () => {
      expect(ex.primaryMuscles.length, `${id}: sin primarios`).toBeGreaterThan(0)
      for (const m of ex.primaryMuscles) {
        expect(ex.secondaryMuscles, `${id}: ${m} en primario y secundario`).not.toContain(m)
      }
    })
  })
})
