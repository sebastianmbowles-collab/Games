import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Builds FNAF: DAY SHIFT into one self-contained HTML file.
export default defineConfig({
  plugins: [viteSingleFile()],
  build: { outDir: 'standalone-ds', emptyOutDir: true, cssCodeSplit: false, assetsInlineLimit: 100000000, chunkSizeWarningLimit: 4000, rollupOptions: { input: 'ds.html' } },
})
