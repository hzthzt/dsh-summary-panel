import { defineConfig } from 'tsdown'

export default defineConfig({
  name: 'dsh-summary-panel/host',
  entry: { index: 'src/index.ts' },
  outDir: 'lib',
  format: 'esm',
  platform: 'node',
  target: 'es2024',
  fixedExtension: false,
  dts: true,
  clean: true,
})
