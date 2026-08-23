import type { PropsLocale, PropsRenderSlots, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
import type { SummaryPanelController } from './controller.ts';
import { NS } from './locales.ts';
export type SummaryPanelProps = PropsRuntime<'shell.overlay'> & PropsRenderSlots<'conversation.summary.section'> & PropsLocale<typeof NS> & {
    controller: SummaryPanelController;
};
export declare function SummaryPanel({ useSessions, renderSlot, controller, t }: SummaryPanelProps): import("react").JSX.Element;
