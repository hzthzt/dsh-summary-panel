import type { SessionId } from '@deepseek-ai/dsh-client-runtime/client'

export const STORAGE_KEY = 'dsh.summary-panel.open.v1'

export interface ISummaryPanel {
  open(sessionId: SessionId): void
  close(sessionId: SessionId): void
  toggle(sessionId: SessionId): void
}

export class SummaryPanelController implements ISummaryPanel {
  readonly #openSessions: Set<SessionId>
  readonly #listeners = new Set<() => void>()
  readonly #storage: Storage | null

  constructor(storage: Storage | null = typeof window === 'undefined' ? null : window.localStorage) {
    this.#storage = storage
    this.#openSessions = readOpenSessions(storage)
  }

  isOpen = (sessionId: SessionId): boolean => this.#openSessions.has(sessionId)

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener)
    return () => { this.#listeners.delete(listener) }
  }

  open(sessionId: SessionId): void {
    if (this.#openSessions.has(sessionId)) return
    this.#openSessions.add(sessionId)
    this.#commit()
  }

  close(sessionId: SessionId): void {
    if (!this.#openSessions.delete(sessionId)) return
    this.#commit()
  }

  toggle(sessionId: SessionId): void {
    if (this.#openSessions.has(sessionId)) this.#openSessions.delete(sessionId)
    else this.#openSessions.add(sessionId)
    this.#commit()
  }

  #commit(): void {
    try {
      this.#storage?.setItem(STORAGE_KEY, JSON.stringify([...this.#openSessions]))
    } catch {
      // Persistence is best-effort; private browsing and quotas must not break the panel.
    }
    for (const listener of this.#listeners) listener()
  }
}

export function readOpenSessions(storage: Storage | null): Set<SessionId> {
  if (storage === null) return new Set()
  try {
    const value: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) return new Set()
    return new Set(value as SessionId[])
  } catch {
    return new Set()
  }
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    summaryPanel: ISummaryPanel
  }
}
