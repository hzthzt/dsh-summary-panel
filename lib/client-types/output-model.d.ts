export interface ProducedRecord {
    readonly seq: number;
    readonly path: string;
}
export interface DeliverablesData {
    readonly produced: readonly ProducedRecord[];
}
export interface TurnWithData {
    readonly data: {
        get(key: string): unknown;
    };
}
export declare function aggregateOutputs(turns: Iterable<TurnWithData>): readonly ProducedRecord[];
export declare function basename(path: string): string;
