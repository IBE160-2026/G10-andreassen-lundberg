/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // Backend kjører på port 8000 under utvikling (se README). E2E-testene
    // setter VAKTMATCH_API_URL for å bruke egne porter.
    proxy: { '/api': process.env.VAKTMATCH_API_URL ?? 'http://localhost:8000' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
