import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots';
import type { SummarySectionComponentProps } from './types.ts';
import { NS } from './locales.ts';
export type OutputsSectionProps = SummarySectionComponentProps & PropsLocale<typeof NS> & {
    openPath(path: string): Promise<void>;
};
export declare function OutputsSection({ sessionId, useSession, useSessions, openPath, t }: OutputsSectionProps): import("react").JSX.Element;
