import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { IconCodeOutline16, IconPlusOutline16, Tooltip } from '@deepseek-ai/dsh-client-ui-primitives'

export interface SummarySectionProps {
  title: ReactNode
  actionLabel?: string | undefined
  onAction?: (() => void) | undefined
  children?: ReactNode
}

export function SummarySection({ title, actionLabel, onAction, children }: SummarySectionProps) {
  return (
    <section className="dsh-summary-section">
      <div className="dsh-summary-section__header">
        <h2>{title}</h2>
        {actionLabel !== undefined && onAction !== undefined && (
          <Tooltip label={actionLabel} side="bottom">
            <button type="button" className="dsh-summary-icon-button" aria-label={actionLabel} onClick={onAction}>
              <IconPlusOutline16 size={16} />
            </button>
          </Tooltip>
        )}
      </div>
      {children}
    </section>
  )
}

export interface SummaryItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode
  primary: ReactNode
  secondary?: ReactNode
}

export function SummaryItem({ icon = <IconCodeOutline16 size={16} />, primary, secondary, ...props }: SummaryItemProps) {
  return (
    <button type="button" className="dsh-summary-item" {...props}>
      <span className="dsh-summary-item__icon">{icon}</span>
      <span className="dsh-summary-item__copy">
        <span className="dsh-summary-item__primary">{primary}</span>
        {secondary !== undefined && <span className="dsh-summary-item__secondary">{secondary}</span>}
      </span>
    </button>
  )
}

export function SummaryEmpty({ children }: { children: ReactNode }) {
  return <p className="dsh-summary-empty">{children}</p>
}
