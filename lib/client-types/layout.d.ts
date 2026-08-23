export declare const PANEL_WIDTH = 320;
export declare const MOBILE_BREAKPOINT = 700;
export interface PanelLayout {
    presentation: 'pinned' | 'overlay';
    mobile: boolean;
    top: number;
    right: number;
    maxHeight?: number;
}
export declare function measurePanelLayout(host: HTMLElement, sessionId: string): {
    layout: PanelLayout;
};
export declare function usePanelLayout(host: HTMLElement | null, sessionId: string, open: boolean): PanelLayout;
