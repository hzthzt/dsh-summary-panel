import type {} from '@deepseek-ai/dsh-client-locale/client'
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-deliverables/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type { SessionId } from '@deepseek-ai/dsh-client-runtime/client'
import { SummaryPanelController } from './controller.ts'
import { SummaryPanel } from './SummaryPanel.tsx'
import { SummaryToggle } from './SummaryToggle.tsx'
import { OutputsSection } from './OutputsSection.tsx'
import { en, NS, zh, type SummaryPanelLocaleKey } from './locales.ts'
import { styles } from './styles.ts'
import type {} from './types.ts'

export { SummaryPanelController, STORAGE_KEY, readOpenSessions, type ISummaryPanel } from './controller.ts'
export { SummarySection, SummaryItem, SummaryEmpty } from './SummarySection.tsx'
export type { SummarySectionProps, SummaryItemProps } from './SummarySection.tsx'
export { aggregateOutputs, basename, type ProducedRecord } from './output-model.ts'
export type { SummaryPresentation, SummarySectionComponentProps, SummarySectionOwnerProps } from './types.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    summaryPanel: SummaryPanelLocaleKey
  }
}

export const inject = ['slots', 'locale', 'sessions', 'workspaces']

/** Register the summary service, host, toggle, and built-in outputs section. */
export function apply(ctx: ClientContext): void {
  const controller = new SummaryPanelController()
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-summary-panel: dictionaries')
  ctx.effect(() => {
    const tag = document.createElement('style')
    tag.dataset.plugin = 'dsh-summary-panel'
    tag.textContent = styles
    document.head.appendChild(tag)
    return () => { tag.remove() }
  }, 'dsh-summary-panel: styles')
  ctx.effect(() => ctx.reflect.provide('summaryPanel', controller), 'dsh-summary-panel: service')

  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'summary-panel',
    order: 20,
    locale: NS,
    children: {
      'conversation.summary.section': { kind: 'list', scope: 'session' },
    },
    inject: () => ({ controller }),
  }, SummaryPanel))

  ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
    name: 'conversation.session.header.utilities',
    id: 'summary-panel-toggle',
    order: 90,
    locale: NS,
    inject: () => ({ controller }),
  }, SummaryToggle))

  ctx.slots.inject('conversation.summary.section', () => ctx.slots.register({
    name: 'conversation.summary.section',
    id: 'outputs',
    order: 10,
    locale: NS,
    inject: (_sessionId: SessionId) => ({
      openPath: (path: string) => ctx.workspaces.openPath(path),
    }),
  }, OutputsSection))
}
