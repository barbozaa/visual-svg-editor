import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/extension/extension.ts'],
  format: ['cjs'],
  outDir: 'dist',
  external: ['vscode'],
  noExternal: [/^(?!vscode$).*/],  // Bundle everything except 'vscode'
  splitting: false,
  sourcemap: false,
  clean: true,
  minify: false,
  platform: 'node',
  target: 'node18',
  esbuildOptions(options) {
    options.external = ['vscode'];
  },
});
