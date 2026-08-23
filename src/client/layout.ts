import { useLayoutEffect, useState } from 'react'

export const PANEL_WIDTH = 320
export const MOBILE_BREAKPOINT = 700

export interface PanelLayout {
  presentation: 'pinned' | 'overlay'
  mobile: boolean
  top: number
  right: number
  maxHeight?: number
}

const FALLBACK: PanelLayout = { presentation: 'overlay', mobile: false, top: 56, right: 12 }

function toggleFor(sessionId: string): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>('[data-dsh-summary-toggle]')]
    .find(element => element.dataset.sessionId === sessionId)
}

export function measurePanelLayout(host: HTMLElement, sessionId: string): {
  layout: PanelLayout
} {
  const overlay = host.closest<HTMLElement>('[data-shell-overlay]')
  const frame = overlay?.parentElement
  if (overlay === null || overlay === undefined || frame === null || frame === undefined) {
    return { layout: FALLBACK }
  }
  const details = overlay.previousElementSibling as HTMLElement | null
  const frameRect = frame.getBoundingClientRect()
  const detailsRect = details?.getBoundingClientRect()
  if (frameRect.width <= 0) {
    return { layout: FALLBACK }
  }
  const mobile = frameRect.width < MOBILE_BREAKPOINT
  if (mobile) return { layout: { presentation: 'overlay', mobile: true, top: 0, right: 0 } }

  const toggle = toggleFor(sessionId)
  const anchor = toggle?.getBoundingClientRect()
  const header = toggle?.closest('header')?.getBoundingClientRect()
  const top = Math.max(12, (header?.bottom ?? anchor?.bottom ?? frameRect.top + 48) - frameRect.top + 8)
  const detailsWidth = detailsRect === undefined || detailsRect.width <= 1 ? 0 : detailsRect.width
  return {
    layout: {
      presentation: 'overlay',
      mobile: false,
      top,
      right: detailsWidth + 12,
      maxHeight: Math.max(0, frameRect.height - top - 12),
    },
  }
}

export function usePanelLayout(host: HTMLElement | null, sessionId: string, open: boolean): PanelLayout {
  const [layout, setLayout] = useState<PanelLayout>(FALLBACK)

  useLayoutEffect(() => {
    if (!open || host === null) return
    let frame: number | undefined
    const update = () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        frame = undefined
        setLayout(measurePanelLayout(host, sessionId).layout)
      })
    }
    update()
    const overlay = host.closest<HTMLElement>('[data-shell-overlay]')
    const frameElement = overlay?.parentElement
    const detailsElement = overlay?.previousElementSibling
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update)
    if (frameElement !== null && frameElement !== undefined) observer?.observe(frameElement)
    if (detailsElement !== null && detailsElement !== undefined) observer?.observe(detailsElement)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('resize', update)
      observer?.disconnect()
      if (frame !== undefined) cancelAnimationFrame(frame)
    }
  }, [host, open, sessionId])

  return layout
}
