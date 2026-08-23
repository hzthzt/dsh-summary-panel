export const NS = 'summaryPanel'

export const zh = {
  'toggle.open': '打开摘要',
  'toggle.close': '关闭摘要',
  'panel.label': '会话摘要',
  'panel.close': '关闭摘要',
  'outputs.title': '输出',
  'outputs.empty': '暂无输出',
  'outputs.open': '打开 {path}',
  'outputs.more': '再显示 {count} 个',
  'outputs.less': '收起',
} as const

export const en: Record<keyof typeof zh, string> = {
  'toggle.open': 'Open summary',
  'toggle.close': 'Close summary',
  'panel.label': 'Conversation summary',
  'panel.close': 'Close summary',
  'outputs.title': 'Outputs',
  'outputs.empty': 'No outputs yet',
  'outputs.open': 'Open {path}',
  'outputs.more': 'Show {count} more',
  'outputs.less': 'Show less',
}

export type SummaryPanelLocaleKey = keyof typeof zh
