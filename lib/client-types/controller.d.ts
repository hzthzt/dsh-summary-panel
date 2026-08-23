import type { SessionId } from '@deepseek-ai/dsh-client-runtime/client';
export declare const STORAGE_KEY = "dsh.summary-panel.open.v1";
export interface ISummaryPanel {
    open(sessionId: SessionId): void;
    close(sessionId: SessionId): void;
    toggle(sessionId: SessionId): void;
}
export declare class SummaryPanelController implements ISummaryPanel {
    #private;
    constructor(storage?: Storage | null);
    isOpen: (sessionId: SessionId) => boolean;
    subscribe: (listener: () => void) => (() => void);
    open(sessionId: SessionId): void;
    close(sessionId: SessionId): void;
    toggle(sessionId: SessionId): void;
}
export declare function readOpenSessions(storage: Storage | null): Set<SessionId>;
declare module '@deepseek-ai/cordis' {
    interface Context {
        summaryPanel: ISummaryPanel;
    }
}
