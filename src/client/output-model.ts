export interface ProducedRecord {
  readonly seq: number
  readonly path: string
}

export interface DeliverablesData {
  readonly produced: readonly ProducedRecord[]
}

export interface TurnWithData {
  readonly data: { get(key: string): unknown }
}

export function aggregateOutputs(turns: Iterable<TurnWithData>): readonly ProducedRecord[] {
  const records: ProducedRecord[] = []
  for (const turn of turns) {
    const data = turn.data.get('deliverables') as DeliverablesData | undefined
    if (data === undefined) continue
    records.push(...data.produced)
  }
  records.sort((left, right) => right.seq - left.seq)
  const seen = new Set<string>()
  return records.filter((record) => {
    if (seen.has(record.path)) return false
    seen.add(record.path)
    return true
  })
}

export function basename(path: string): string {
  const index = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))
  return index < 0 ? path : path.slice(index + 1)
}
