import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import path from 'path'

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/unit/setup.ts'],
    include: ['tests/integration/**/*.test.ts'],
    exclude: [
      'tests/e2e/**',
      'tests/unit/**',
      'tests/component/**',
      'node_modules/**',
      '**/node_modules/**'
    ],
  },
})
