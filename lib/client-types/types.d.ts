import type { PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
export type SummaryPresentation = 'pinned' | 'overlay';
export interface SummarySectionOwnerProps {
    presentation: SummaryPresentation;
    closePanel(): void;
}
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface SlotMap {
        'conversation.summary.section': {
            kind: 'list';
            scope: 'session';
            owner: SummarySectionOwnerProps;
        };
    }
}
export type SummarySectionComponentProps = PropsRuntime<'conversation.summary.section'>;
