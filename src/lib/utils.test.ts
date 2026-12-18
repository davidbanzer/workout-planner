import { cn } from '@/lib/utils'

describe('cn', () => {
  it('mergea clases de tailwind en conflicto', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4')
  })
})
