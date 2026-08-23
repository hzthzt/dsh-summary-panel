import { useMemo, useState } from 'react'
import { resolveWorkspacePath } from '@deepseek-ai/dsh-client-runtime/client'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import type { SummarySectionComponentProps } from './types.ts'
import { aggregateOutputs, basename } from './output-model.ts'
import { SummaryEmpty, SummaryItem, SummarySection } from './SummarySection.tsx'
import { NS } from './locales.ts'

const COLLAPSED_COUNT = 5

export type OutputsSectionProps = SummarySectionComponentProps
  & PropsLocale<typeof NS>
  & { openPath(path: string): Promise<void> }

export function OutputsSection({ sessionId, useSession, useSessions, openPath, t }: OutputsSectionProps) {
  const timeline = useSession(snapshot => snapshot.chat.timeline)
  const cwd = useSessions(state => state.byId[sessionId]?.cwd)
  const outputs = useMemo(() => aggregateOutputs(timeline.turns.values()), [timeline])
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? outputs : outputs.slice(0, COLLAPSED_COUNT)
  const remaining = Math.max(0, outputs.length - COLLAPSED_COUNT)

  return (
    <SummarySection title={t('outputs.title')}>
      {outputs.length === 0
        ? <SummaryEmpty>{t('outputs.empty')}</SummaryEmpty>
        : (
          <div className="dsh-summary-list">
            {visible.map(output => (
              <SummaryItem
                key={output.path}
                primary={basename(output.path)}
                secondary={output.path}
                aria-label={t('outputs.open', { path: output.path })}
                title={output.path}
                onClick={() => { void openPath(resolveWorkspacePath(cwd, output.path)) }}
              />
            ))}
            {outputs.length > COLLAPSED_COUNT && (
              <button type="button" className="dsh-summary-disclosure" onClick={() => { setExpanded(value => !value) }}>
                {expanded ? t('outputs.less') : t('outputs.more', { count: remaining })}
              </button>
            )}
          </div>
        )}
    </SummarySection>
  )
}
