import { useCallback, useSyncExternalStore } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { IconListPenOutline16, Tooltip } from '@deepseek-ai/dsh-client-ui-primitives'
import type { SummaryPanelController } from './controller.ts'
import { NS } from './locales.ts'

export type SummaryToggleProps = PropsRuntime<'conversation.session.header.utilities'>
  & PropsLocale<typeof NS>
  & { controller: SummaryPanelController }

export function SummaryToggle({ sessionId, controller, t }: SummaryToggleProps) {
  const snapshot = useCallback(() => controller.isOpen(sessionId), [controller, sessionId])
  const open = useSyncExternalStore(controller.subscribe, snapshot, snapshot)
  const label = t(open ? 'toggle.close' : 'toggle.open')
  return (
    <Tooltip label={label} side="bottom">
      <button
        type="button"
        className="dsh-summary-toggle"
        data-dsh-summary-toggle
        data-session-id={sessionId}
        aria-label={label}
        aria-expanded={open}
        aria-controls={`dsh-summary-panel-${sessionId}`}
        onClick={() => { controller.toggle(sessionId) }}
      >
        <IconListPenOutline16 size={16} />
      </button>
    </Tooltip>
  )
}
