import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/kotova-shift-cover-demo/',
  plugins: [react()],
  test: {
    // jsdom for React UI tests; logic tests also run fine under it
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
  },
})
