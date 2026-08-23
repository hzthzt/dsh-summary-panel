import { access, writeFile } from 'node:fs/promises'

const generatedEntry = new URL('../lib/client-types/index.d.ts', import.meta.url)
await access(generatedEntry)
await writeFile(
  new URL('../lib/client.d.ts', import.meta.url),
  "export * from './client-types/index.js'\n",
  'utf8',
)
