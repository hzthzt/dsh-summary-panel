import { describe, expect, it, vi } from 'vitest'
import type { SessionId } from '@deepseek-ai/dsh-client-runtime/client'
import { readOpenSessions, STORAGE_KEY, SummaryPanelController } from '../src/client/controller.ts'

function memoryStorage(initial?: string): Storage {
  const values = new Map<string, string>()
  if (initial !== undefined) values.set(STORAGE_KEY, initial)
  return {
    get length() { return values.size },
    clear: () => { values.clear() },
    getItem: key => values.get(key) ?? null,
    key: index => [...values.keys()][index] ?? null,
    removeItem: key => { values.delete(key) },
    setItem: (key, value) => { values.set(key, value) },
  }
}

const id = (value: string) => value as SessionId

describe('SummaryPanelController', () => {
  it('persists open state independently per session', () => {
    const storage = memoryStorage()
    const controller = new SummaryPanelController(storage)
    const listener = vi.fn()
    controller.subscribe(listener)
    controller.open(id('one'))
    controller.open(id('two'))
    controller.close(id('one'))

    expect(controller.isOpen(id('one'))).toBe(false)
    expect(controller.isOpen(id('two'))).toBe(true)
    expect(JSON.parse(storage.getItem(STORAGE_KEY) ?? 'null')).toEqual(['two'])
    expect(listener).toHaveBeenCalledTimes(3)
    expect(new SummaryPanelController(storage).isOpen(id('two'))).toBe(true)
  })

  it('treats malformed or wrong-shaped storage as empty', () => {
    expect(readOpenSessions(memoryStorage('{bad'))).toEqual(new Set())
    expect(readOpenSessions(memoryStorage('{"open":true}'))).toEqual(new Set())
    expect(readOpenSessions(memoryStorage('["ok", 2]'))).toEqual(new Set())
  })

  it('keeps working when storage writes fail', () => {
    const storage = memoryStorage()
    storage.setItem = () => { throw new Error('quota') }
    const controller = new SummaryPanelController(storage)
    expect(() => { controller.toggle(id('session')) }).not.toThrow()
    expect(controller.isOpen(id('session'))).toBe(true)
  })
})
