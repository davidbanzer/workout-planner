import { describe, expect, it } from 'vitest'
import { catalog } from '../data/catalog'
import { findAlternatives } from './findAlternatives'
import { LEVELS, type Exercise } from './types'

const byId = (id: string) => {
  const e = catalog.find((x) => x.id === id)
  if (!e) throw new Error(`No existe ${id}`)
  return e
}

describe('findAlternatives', () => {
  it('ofrece el mismo movimiento con un músculo principal en común', () => {
    const prensa = byId('prensa-de-piernas')
    const alts = findAlternatives(prensa, catalog)
    expect(alts.length).toBeGreaterThan(0)
    for (const a of alts) {
      expect(a.samePattern).toBe(true)
      expect(a.exercise.pattern).toBe(prensa.pattern)
      expect(a.shared.length).toBeGreaterThan(0)
      expect(a.exercise.id).not.toBe(prensa.id)
    }
  })

  it('a igual cantidad de músculos en común, prefiere otro equipo', () => {
    const alts = findAlternatives(byId('prensa-de-piernas'), catalog)
    const top = alts.filter((a) => a.shared.length === alts[0]!.shared.length)
    const firstMachine = top.findIndex((a) => a.exercise.equipment === 'machine')
    const lastOther = top.findLastIndex((a) => a.exercise.equipment !== 'machine')
    if (firstMachine !== -1 && lastOther !== -1) expect(lastOther).toBeLessThan(firstMachine)
  })

  it('respeta el nivel y los excluidos', () => {
    const remo = byId('remo-sentado-en-maquina')
    const alts = findAlternatives(remo, catalog, {
      level: 'beginner',
      exclude: ['remo-en-polea-baja'],
    })
    expect(alts.every((a) => a.exercise.minLevel === 'beginner')).toBe(true)
    expect(alts.some((a) => a.exercise.id === 'remo-en-polea-baja')).toBe(false)
  })

  it('con pocas opciones del mismo movimiento, completa con otros del mismo músculo', () => {
    const alts = findAlternatives(byId('curl-femoral-acostado-en-maquina'), catalog, {
      level: 'intermediate',
    })
    expect(alts.length).toBeGreaterThanOrEqual(3)
    expect(alts[0]!.samePattern).toBe(true) // los del mismo movimiento van primero
    expect(alts.slice(1).every((a) => a.exercise.primaryMuscles.includes('hamstrings'))).toBe(true)
  })

  it('si no hay del mismo movimiento, cae a otro que trabaje el músculo principal', () => {
    const unico: Exercise = {
      ...byId('curl-femoral-acostado-en-maquina'),
      id: 'x',
      pattern: 'core',
    }
    const alts = findAlternatives(unico, [unico, ...catalog.filter((e) => e.pattern !== 'core')])
    expect(alts.length).toBeGreaterThan(0)
    expect(
      alts.every((a) => !a.samePattern && a.exercise.primaryMuscles.includes('hamstrings')),
    ).toBe(true)
  })

  it.each(LEVELS)(
    'todo ejercicio accesible en nivel %s tiene al menos una alternativa',
    (level) => {
      const accessible = catalog.filter((e) => LEVELS.indexOf(e.minLevel) <= LEVELS.indexOf(level))
      const sinAlternativa = accessible
        .filter((e) => findAlternatives(e, catalog, { level }).length === 0)
        .map((e) => e.id)
      expect(sinAlternativa).toEqual([])
    },
  )
})
