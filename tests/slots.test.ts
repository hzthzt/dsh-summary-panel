import { describe, expect, it } from 'vitest'
import { SlotCore, type SlotComponent } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '../src/client/types.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface SlotMap {
    'test.shell.overlay': { kind: 'list'; scope: 'root' }
  }
}

const Component: SlotComponent<object> = () => null

describe('summary section slot lifecycle', () => {
  it('declares the host, orders third-party sections, and cascades cleanup', () => {
    const slots = new SlotCore()
    const disposeRoot = slots.register({
      name: 'root',
      children: { 'test.shell.overlay': { kind: 'list', scope: 'root' } },
    }, Component as never)
    const disposeHost = slots.register({
      name: 'test.shell.overlay',
      id: 'summary-panel',
      children: {
        'conversation.summary.section': { kind: 'list', scope: 'session' },
      },
    }, Component as never)
    slots.register({ name: 'conversation.summary.section', id: 'outputs', order: 10 }, Component)
    const disposeLate = slots.register({ name: 'conversation.summary.section', id: 'late', order: 80 }, Component)
    const disposeEarly = slots.register({ name: 'conversation.summary.section', id: 'early', order: 5 }, Component)

    expect(slots.specDynamic('conversation.summary.section')).toEqual({ kind: 'list', scope: 'session' })
    expect(slots.entries('conversation.summary.section').map(entry => entry.options.id)).toEqual(['early', 'outputs', 'late'])
    disposeEarly()
    expect(slots.entries('conversation.summary.section').map(entry => entry.options.id)).toEqual(['outputs', 'late'])
    disposeLate()
    disposeHost()
    expect(slots.specDynamic('conversation.summary.section')).toBeUndefined()
    expect(slots.entries('conversation.summary.section')).toHaveLength(0)
    disposeRoot()
  })
})
