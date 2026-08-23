import { useCallback, useLayoutEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { IconListPenOutline16, Tooltip } from '@deepseek-ai/dsh-client-ui-primitives'
import type { SummaryPanelController } from './controller.ts'
import { NS } from './locales.ts'

export type SummaryToggleProps = PropsRuntime<'conversation.session.header.utilities'>
  & PropsLocale<typeof NS>
  & { controller: SummaryPanelController }

const TOOLBAR_BUTTON_SIZE = 28
const TOOLBAR_GAP = 4

function toolbarPosition(): CSSProperties | undefined {
  const cluster = [...document.querySelectorAll<HTMLElement>('[data-dsh-toggle-cluster]')]
    .find(element => {
      const rect = element.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0
    })
  if (cluster === undefined) return undefined
  const rect = cluster.getBoundingClientRect()
  return {
    position: 'fixed',
    left: Math.max(8, rect.left - TOOLBAR_BUTTON_SIZE - TOOLBAR_GAP),
    top: rect.top,
    zIndex: 46,
  }
}

export function SummaryToggle({ sessionId, controller, t }: SummaryToggleProps) {
  const snapshot = useCallback(() => controller.isOpen(sessionId), [controller, sessionId])
  const open = useSyncExternalStore(controller.subscribe, snapshot, snapshot)
  const [position, setPosition] = useState<CSSProperties | undefined>()
  const label = t(open ? 'toggle.close' : 'toggle.open')

  useLayoutEffect(() => {
    let cluster: Element | undefined
    const observer = typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(update)
    function update() {
      const nextCluster = [...document.querySelectorAll<HTMLElement>('[data-dsh-toggle-cluster]')]
        .find(element => {
          const rect = element.getBoundingClientRect()
          return rect.width > 0 && rect.height > 0
        })
      if (nextCluster !== cluster) {
        observer?.disconnect()
        cluster = nextCluster
        if (cluster !== undefined) observer?.observe(cluster)
      }
      const next = toolbarPosition()
      setPosition(current => (
        current?.left === next?.left
        && current?.top === next?.top
        && current?.position === next?.position
          ? current
          : next
      ))
    }
    update()
    const mutations = typeof MutationObserver === 'undefined' ? undefined : new MutationObserver(update)
    mutations?.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('resize', update)
      mutations?.disconnect()
      observer?.disconnect()
    }
  }, [])

  return (
    <Tooltip label={label} side="bottom">
      <button
        type="button"
        className="dsh-summary-toggle"
        data-dsh-summary-toggle
        data-toolbar-aligned={position === undefined ? undefined : true}
        data-session-id={sessionId}
        aria-label={label}
        aria-expanded={open}
        aria-controls={`dsh-summary-panel-${sessionId}`}
        style={position}
        onClick={() => { controller.toggle(sessionId) }}
      >
        <IconListPenOutline16 size={16} />
      </button>
    </Tooltip>
  )
}
