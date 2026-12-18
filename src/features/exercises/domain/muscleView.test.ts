import { describe, expect, it } from 'vitest'
import { dominantView } from './muscleView'

describe('dominantView', () => {
  it('gana la vista con más músculos principales', () => {
    expect(dominantView(['lats', 'biceps', 'upper_back'])).toBe('back')
    expect(dominantView(['chest', 'triceps', 'front_delts'])).toBe('front')
  })

  it('si empatan, manda el primer músculo principal', () => {
    expect(dominantView(['quads', 'glutes'], ['hamstrings'])).toBe('front')
    expect(dominantView(['glutes', 'quads'])).toBe('back')
  })

  it('con músculos visibles en ambas vistas, deciden los secundarios', () => {
    expect(dominantView(['calves'], ['hamstrings'])).toBe('back')
    expect(dominantView(['traps'])).toBe('front')
  })
})
