import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client';
import { type SummaryPanelLocaleKey } from './locales.ts';
export { SummaryPanelController, STORAGE_KEY, readOpenSessions, type ISummaryPanel } from './controller.ts';
export { SummarySection, SummaryItem, SummaryEmpty } from './SummarySection.tsx';
export type { SummarySectionProps, SummaryItemProps } from './SummarySection.tsx';
export { aggregateOutputs, basename, type ProducedRecord } from './output-model.ts';
export type { SummaryPresentation, SummarySectionComponentProps, SummarySectionOwnerProps } from './types.ts';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        summaryPanel: SummaryPanelLocaleKey;
    }
}
export declare const inject: string[];
/** Register the summary service, host, toggle, and built-in outputs section. */
export declare function apply(ctx: ClientContext): void;
