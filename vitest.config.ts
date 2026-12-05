import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Separate from vite.config.ts so tests don't run the SEO build plugin.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // Never let a test reach a real Supabase project, even if .env.local is present.
    env: {
      VITE_SUPABASE_URL: 'http://supabase.test.invalid',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'test-key',
    },
    restoreMocks: true,
  },
})
