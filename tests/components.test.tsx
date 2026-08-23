// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SessionId } from '@deepseek-ai/dsh-client-runtime/client'
import { OutputsSection, type OutputsSectionProps } from '../src/client/OutputsSection.tsx'
import { SummaryPanel, type SummaryPanelProps } from '../src/client/SummaryPanel.tsx'
import { SummarySection } from '../src/client/SummarySection.tsx'
import { SummaryToggle, type SummaryToggleProps } from '../src/client/SummaryToggle.tsx'
import { SummaryPanelController } from '../src/client/controller.ts'
import { zh } from '../src/client/locales.ts'

vi.mock('@deepseek-ai/dsh-client-runtime/client', () => ({
  resolveWorkspacePath: (cwd: string | undefined, path: string) => cwd === undefined || /^(?:[A-Za-z]:[\\/]|\/)/.test(path)
    ? path
    : `${cwd.replace(/[\\/]$/, '')}/${path}`,
}))
vi.mock('@deepseek-ai/dsh-client-ui-primitives', async () => {
  const React = await import('react')
  const Icon = () => React.createElement('span', { 'aria-hidden': true })
  return {
    IconListPenOutline16: Icon,
    IconPlusOutline16: Icon,
    IconCloseOutline16: Icon,
    IconCodeOutline16: Icon,
    Tooltip: ({ children }: { children: ReactNode }) => children,
  }
})

const t = (key: keyof typeof zh, params?: Record<string, unknown>) => {
  let value: string = zh[key]
  for (const [name, replacement] of Object.entries(params ?? {})) {
    value = value.replace(`{${name}}`, String(replacement))
  }
  return value
}
const sessionId = 'session-1' as SessionId

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  vi.stubGlobal('ResizeObserver', class {
    observe(): void {}
    disconnect(): void {}
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('public summary components', () => {
  it('shows the optional add action only when both action props are supplied', () => {
    const action = vi.fn()
    const view = render(<SummarySection title="Section">body</SummarySection>)
    expect(view.queryByRole('button')).toBeNull()
    view.rerender(<SummarySection title="Section" actionLabel="Add" onAction={action}>body</SummarySection>)
    fireEvent.click(view.getByRole('button', { name: 'Add' }))
    expect(action).toHaveBeenCalledOnce()
  })

  it('toggles with correct ARIA state and label', () => {
    const controller = new SummaryPanelController(localStorage)
    const props = { sessionId, controller, t } as unknown as SummaryToggleProps
    const view = render(<SummaryToggle {...props} />)
    const button = view.getByRole('button', { name: '打开摘要' })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(button)
    expect(view.getByRole('button', { name: '关闭摘要' }).getAttribute('aria-expanded')).toBe('true')
  })

  it('aligns with an available shell toggle cluster', () => {
    const rect = (x: number, y: number, width: number, height: number): DOMRect => ({ x, y, width, height, top: y, right: x + width, bottom: y + height, left: x, toJSON: () => ({}) })
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.hasAttribute('data-dsh-toggle-cluster') ? rect(200, 3, 60, 28) : rect(0, 0, 28, 28)
    })
    const controller = new SummaryPanelController(localStorage)
    const props = { sessionId, controller, t } as unknown as SummaryToggleProps
    const view = render(<><div data-dsh-toggle-cluster /><SummaryToggle {...props} /></>)
    const button = view.getByRole('button', { name: '打开摘要' })

    expect(button.style.position).toBe('fixed')
    expect(button.style.left).toBe('168px')
    expect(button.style.top).toBe('3px')
  })
})

describe('OutputsSection', () => {
  it('expands, collapses, and opens resolved workspace paths', () => {
    const openPath = vi.fn(async () => {})
    const produced = Array.from({ length: 7 }, (_, index) => ({ seq: index + 1, path: `out/file-${index + 1}.txt` }))
    const snapshot = { chat: { timeline: { turns: new Map([[1, { data: new Map([['deliverables', { produced }]]) }]]) } } }
    const props = {
      sessionId,
      useSession: (selector: (value: typeof snapshot) => unknown) => selector(snapshot),
      useSessions: (selector: (value: { byId: Record<string, { cwd: string }> }) => unknown) => selector({ byId: { [sessionId]: { cwd: '/workspace' } } }),
      openPath,
      t,
      presentation: 'overlay',
      closePanel: () => {},
    } as unknown as OutputsSectionProps
    const view = render(<OutputsSection {...props} />)

    expect(view.getAllByRole('button', { name: /打开 out\/file/ })).toHaveLength(5)
    fireEvent.click(view.getByRole('button', { name: '再显示 2 个' }))
    expect(view.getAllByRole('button', { name: /打开 out\/file/ })).toHaveLength(7)
    fireEvent.click(view.getByRole('button', { name: '收起' }))
    expect(view.getAllByRole('button', { name: /打开 out\/file/ })).toHaveLength(5)
    fireEvent.click(view.getByRole('button', { name: '打开 out/file-7.txt' }))
    expect(openPath).toHaveBeenCalledWith('/workspace/out/file-7.txt')
  })

  it('renders an honest empty state without an add action', () => {
    const snapshot = { chat: { timeline: { turns: new Map() } } }
    const props = {
      sessionId,
      useSession: (selector: (value: typeof snapshot) => unknown) => selector(snapshot),
      useSessions: (selector: (value: { byId: object }) => unknown) => selector({ byId: {} }),
      openPath: async () => {}, t, presentation: 'overlay', closePanel: () => {},
    } as unknown as OutputsSectionProps
    const view = render(<OutputsSection {...props} />)
    expect(view.getByText('暂无输出')).toBeTruthy()
    expect(view.queryByRole('button')).toBeNull()
  })
})

describe('SummaryPanel dismissal', () => {
  function props(controller: SummaryPanelController): SummaryPanelProps {
    return {
      controller,
      t,
      useSessions: (selector: (value: { current: SessionId }) => unknown) => selector({ current: sessionId }),
      renderSlot: () => <div>section</div>,
    } as unknown as SummaryPanelProps
  }

  it('closes on Escape', () => {
    const controller = new SummaryPanelController(localStorage)
    controller.open(sessionId)
    const view = render(<SummaryPanel {...props(controller)} />)
    expect(view.getByLabelText('会话摘要')).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(view.queryByLabelText('会话摘要')).toBeNull()
  })

  it('stays open while shell controls are clicked or resized', () => {
    const controller = new SummaryPanelController(localStorage)
    controller.open(sessionId)
    const view = render(
      <>
        <button type="button">Toggle sidebar</button>
        <div data-side="sidebar" />
        <div data-testid="transcript" />
        <SummaryPanel {...props(controller)} />
      </>,
    )

    fireEvent.pointerDown(view.getByRole('button', { name: 'Toggle sidebar' }))
    expect(view.getByLabelText('会话摘要')).toBeTruthy()
    fireEvent.pointerDown(view.container.querySelector('[data-side="sidebar"]')!)
    expect(view.getByLabelText('会话摘要')).toBeTruthy()
    fireEvent.pointerDown(view.getByTestId('transcript'))
    expect(view.queryByLabelText('会话摘要')).toBeNull()
  })

  it('observes the details column so horizontal resizing repositions the panel', () => {
    const observed: Element[] = []
    vi.stubGlobal('ResizeObserver', class {
      observe(element: Element): void { observed.push(element) }
      disconnect(): void {}
    })
    const controller = new SummaryPanelController(localStorage)
    controller.open(sessionId)
    const view = render(
      <div data-frame><div /><main /><aside data-details /><div data-shell-overlay><SummaryPanel {...props(controller)} /></div></div>,
    )
    act(() => {})

    expect(observed).toContain(view.container.querySelector('[data-frame]'))
    expect(observed).toContain(view.container.querySelector('[data-details]'))
  })

  it('lets desktop content determine height up to the available viewport', () => {
    const controller = new SummaryPanelController(localStorage)
    controller.open(sessionId)
    const rect = (width: number, height: number): DOMRect => ({ x: 0, y: 0, width, height, top: 0, right: width, bottom: height, left: 0, toJSON: () => ({}) })
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.hasAttribute('data-frame') ? rect(1180, 800) : rect(1100, 800)
    })
    const view = render(
      <div data-frame><div /><div /><div /><div data-shell-overlay><SummaryPanel {...props(controller)} /></div></div>,
    )
    act(() => {})
    const panel = view.getByLabelText('会话摘要')
    expect(panel.style.height).toBe('')
    expect(panel.style.bottom).toBe('')
    expect(panel.style.maxHeight).toBe('732px')
  })

  it('provides a mobile backdrop and explicit close button', () => {
    const controller = new SummaryPanelController(localStorage)
    controller.open(sessionId)
    const rect = (width: number): DOMRect => ({ x: 0, y: 0, width, height: 844, top: 0, right: width, bottom: 844, left: 0, toJSON: () => ({}) })
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return rect(this.hasAttribute('data-frame') ? 390 : 300)
    })
    const view = render(
      <div data-frame><div /><div /><div /><div data-shell-overlay><SummaryPanel {...props(controller)} /></div></div>,
    )
    act(() => {})
    expect(view.getByLabelText('会话摘要').getAttribute('data-mobile')).not.toBeNull()
    const closeButtons = view.getAllByRole('button', { name: '关闭摘要' })
    fireEvent.click(closeButtons[0]!)
    expect(view.queryByLabelText('会话摘要')).toBeNull()
  })
})
