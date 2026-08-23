import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
import type { SummaryPanelController } from './controller.ts';
import { NS } from './locales.ts';
export type SummaryToggleProps = PropsRuntime<'conversation.session.header.utilities'> & PropsLocale<typeof NS> & {
    controller: SummaryPanelController;
};
export declare function SummaryToggle({ sessionId, controller, t }: SummaryToggleProps): import("react").JSX.Element;
