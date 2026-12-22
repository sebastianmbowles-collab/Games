import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Builds the preview page for the original characters.
export default defineConfig({
  plugins: [viteSingleFile()],
  build: { outDir: 'standalone-newcast', emptyOutDir: true, cssCodeSplit: false, assetsInlineLimit: 100000000, chunkSizeWarningLimit: 4000, rollupOptions: { input: 'newcast.html' } },
})
