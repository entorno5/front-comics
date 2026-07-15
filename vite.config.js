import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react({
    // Habilita JSX en archivos .js (necesario para test helpers como SentinelWrapper)
    include: ['**/*.jsx', '**/*.js'],
  })],  test: {
    environment: 'happy-dom',
    setupFiles: ['./src/test/setup.js'],
    globals: true,
    pool: 'vmThreads',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
    },
  },
})
