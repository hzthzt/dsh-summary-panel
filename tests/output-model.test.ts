import { describe, expect, it } from 'vitest'
import { aggregateOutputs, basename } from '../src/client/output-model.ts'

function turn(...produced: ReadonlyArray<readonly [number, string]>) {
  return {
    data: new Map<string, unknown>([[
      'deliverables',
      { produced: produced.map(([seq, path]) => ({ seq, path })) },
    ]]),
  }
}

describe('aggregateOutputs', () => {
  it('deduplicates exact paths and sorts by their latest successful seq', () => {
    expect(aggregateOutputs([
      turn([2, 'src/a.ts'], [3, 'src/b.ts']),
      turn([9, 'src/a.ts'], [8, 'src/c.ts']),
    ])).toEqual([
      { seq: 9, path: 'src/a.ts' },
      { seq: 8, path: 'src/c.ts' },
      { seq: 3, path: 'src/b.ts' },
    ])
  })

  it('keeps path comparison exact and ignores turns without deliverables', () => {
    expect(aggregateOutputs([
      { data: new Map() },
      turn([2, 'A.ts'], [1, 'a.ts']),
    ]).map(item => item.path)).toEqual(['A.ts', 'a.ts'])
    expect(basename('deep/path/file.ts')).toBe('file.ts')
    expect(basename('deep\\path\\file.ts')).toBe('file.ts')
  })
})
