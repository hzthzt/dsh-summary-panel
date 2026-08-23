// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { measurePanelLayout } from '../src/client/layout.ts'

function rect(width: number, left = 0, top = 0, height = 800): DOMRect {
  return { x: left, y: top, width, height, top, right: left + width, bottom: top + height, left, toJSON: () => ({}) }
}

function frame(centerWidth: number, detailsWidth: number, frameWidth = centerWidth + detailsWidth + 80) {
  const root = document.createElement('div')
  const sidebar = document.createElement('div')
  const center = document.createElement('main')
  const details = document.createElement('aside')
  const overlay = document.createElement('div')
  const host = document.createElement('div')
  overlay.dataset.shellOverlay = ''
  overlay.appendChild(host)
  root.append(sidebar, center, details, overlay)
  vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(rect(frameWidth))
  vi.spyOn(center, 'getBoundingClientRect').mockReturnValue(rect(centerWidth, 80))
  vi.spyOn(details, 'getBoundingClientRect').mockReturnValue(rect(detailsWidth, 80 + centerWidth))
  return { root, center, host }
}

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('summary panel layout', () => {
  it('uses a content-sized overlay without reserving center space', () => {
    const { center, host } = frame(1100, 0)
    const measured = measurePanelLayout(host, 'session')
    center.setAttribute('style', 'color: red')
    expect(measured.layout).toEqual({ presentation: 'overlay', right: 12, mobile: false, top: 56, maxHeight: 732 })
    expect(center.getAttribute('style')).toBe('color: red')
    expect(center.hasAttribute('data-dsh-summary-reserved')).toBe(false)
  })

  it('places the panel to the left of an open details column', () => {
    const { host } = frame(1000, 360)
    expect(measurePanelLayout(host, 'session').layout.right).toBe(372)
  })

  it('starts below the full session header instead of the toggle button', () => {
    const { root, host } = frame(1100, 0)
    const header = document.createElement('header')
    const toggle = document.createElement('button')
    toggle.dataset.dshSummaryToggle = ''
    toggle.dataset.sessionId = 'session'
    header.append(toggle)
    root.prepend(header)
    document.body.append(root)
    vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(rect(1180, 0, 20))
    vi.spyOn(toggle, 'getBoundingClientRect').mockReturnValue(rect(28, 110, 38, 28))
    vi.spyOn(header, 'getBoundingClientRect').mockReturnValue(rect(1100, 80, 20, 76))

    expect(measurePanelLayout(host, 'session').layout).toMatchObject({ top: 84, maxHeight: 704 })
  })

  it('uses the overlay at every desktop width and a drawer on mobile frames', () => {
    expect(measurePanelLayout(frame(1100, 0).host, 'session').layout.presentation).toBe('overlay')
    expect(measurePanelLayout(frame(900, 0).host, 'session').layout.presentation).toBe('overlay')
    expect(measurePanelLayout(frame(300, 0, 390).host, 'session').layout).toMatchObject({ mobile: true, top: 0, right: 0 })
  })

  it('falls back safely when shell geometry cannot be discovered', () => {
    const host = document.createElement('div')
    expect(measurePanelLayout(host, 'session').layout).toEqual({ presentation: 'overlay', mobile: false, top: 56, right: 12 })
  })
})
