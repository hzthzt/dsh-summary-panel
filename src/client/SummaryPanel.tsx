import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { PropsLocale, PropsRenderSlots, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { IconCloseOutline16, Tooltip } from '@deepseek-ai/dsh-client-ui-primitives'
import type { SummaryPanelController } from './controller.ts'
import { usePanelLayout } from './layout.ts'
import { NS } from './locales.ts'

export type SummaryPanelProps = PropsRuntime<'shell.overlay'>
  & PropsRenderSlots<'conversation.summary.section'>
  & PropsLocale<typeof NS>
  & { controller: SummaryPanelController }

const PERSISTENT_INTERACTION = [
  'button',
  'a',
  'input',
  'textarea',
  'select',
  '[role="button"]',
  '[role="separator"]',
  '[data-side]',
  '[data-dsh-panel-host]',
].join(',')

export function SummaryPanel({ useSessions, renderSlot, controller, t }: SummaryPanelProps) {
  const sessionId = useSessions(state => state.current)
  const snapshot = useCallback(
    () => sessionId !== undefined && controller.isOpen(sessionId),
    [controller, sessionId],
  )
  const open = useSyncExternalStore(controller.subscribe, snapshot, snapshot)
  const [host, setHost] = useState<HTMLDivElement | null>(null)
  const panel = useRef<HTMLElement | null>(null)
  const layout = usePanelLayout(host, sessionId ?? '', open)
  const close = useCallback(() => {
    if (sessionId !== undefined) controller.close(sessionId)
  }, [controller, sessionId])

  useEffect(() => {
    if (!open || sessionId === undefined) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node) || panel.current?.contains(target)) return
      const toggle = target instanceof Element ? target.closest('[data-dsh-summary-toggle]') : null
      const persistent = target instanceof Element ? target.closest(PERSISTENT_INTERACTION) : null
      if (toggle === null && persistent === null) close()
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [close, layout.presentation, open, sessionId])

  return (
    <div ref={setHost} className="dsh-summary-host" data-open={open || undefined}>
      {open && sessionId !== undefined && (
        <>
          {layout.mobile && <button type="button" className="dsh-summary-backdrop" aria-label={t('panel.close')} onClick={close} />}
          <aside
            ref={panel}
            id={`dsh-summary-panel-${sessionId}`}
            className="dsh-summary-panel"
            data-presentation={layout.presentation}
            data-mobile={layout.mobile || undefined}
            aria-label={t('panel.label')}
            style={{ top: layout.top, right: layout.right, maxHeight: layout.maxHeight }}
          >
            <div className="dsh-summary-panel__mobile-header">
              <span>{t('panel.label')}</span>
              <Tooltip label={t('panel.close')} side="bottom">
                <button type="button" className="dsh-summary-icon-button" aria-label={t('panel.close')} onClick={close}>
                  <IconCloseOutline16 size={16} />
                </button>
              </Tooltip>
            </div>
            <div className="dsh-summary-panel__content">
              {renderSlot('conversation.summary.section', {
                presentation: layout.presentation,
                closePanel: close,
              })}
            </div>
          </aside>
        </>
      )}
    </div>
  )
}
