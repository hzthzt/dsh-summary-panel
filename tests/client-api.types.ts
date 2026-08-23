import {
  SummaryEmpty,
  SummaryItem,
  SummarySection,
  type SummaryPresentation,
  type SummarySectionComponentProps,
} from 'dsh-summary-panel/client'

const presentation: SummaryPresentation = 'overlay'
const sectionProps = {} as SummarySectionComponentProps

void [SummarySection, SummaryItem, SummaryEmpty, presentation, sectionProps]
