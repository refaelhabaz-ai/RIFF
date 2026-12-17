import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `--mode standalone` builds a single self-contained page: fonts inlined, tiles loaded straight from OpenFreeMap.
export default defineConfig(({ mode }) => {
  const standalone = mode === 'standalone'
  return {
    plugins: [react()],
    define: { __STANDALONE__: JSON.stringify(standalone) },
    server: { proxy: { '/api': 'http://127.0.0.1:8787', '/fixtures': 'http://127.0.0.1:8787' } },
    build: {
      outDir: standalone ? 'standalone/build' : 'dist',
      target: 'es2022',
      assetsInlineLimit: standalone ? 1e9 : 4096,
      cssCodeSplit: !standalone,
      rollupOptions: standalone ? { output: { inlineDynamicImports: true } } : {},
    },
  }
})
