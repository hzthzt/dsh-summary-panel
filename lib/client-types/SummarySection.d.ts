import type { ButtonHTMLAttributes, ReactNode } from 'react';
export interface SummarySectionProps {
    title: ReactNode;
    actionLabel?: string | undefined;
    onAction?: (() => void) | undefined;
    children?: ReactNode;
}
export declare function SummarySection({ title, actionLabel, onAction, children }: SummarySectionProps): import("react").JSX.Element;
export interface SummaryItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    icon?: ReactNode;
    primary: ReactNode;
    secondary?: ReactNode;
}
export declare function SummaryItem({ icon, primary, secondary, ...props }: SummaryItemProps): import("react").JSX.Element;
export declare function SummaryEmpty({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
