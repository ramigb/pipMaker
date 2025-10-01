import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    target: 'es2020',
    outDir: 'dist',
    minify: 'terser'
  },
  server: {
    port: 3000,
    open: true
  },
  optimizeDeps: {
    include: ['sql.js']
  }
})