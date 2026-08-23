import { describe, expect, it } from 'vitest'
import { apply, name } from '../src/index.ts'

describe('dsh-summary-panel', () => {
  it('exports a stable plugin name', () => {
    expect(name).toBe('dsh-summary-panel')
  })

  it('loads its initial Host implementation', () => {
    expect(() => apply({} as never)).not.toThrow()
  })
})
