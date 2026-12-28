import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative asset paths let the build run from any folder, including GitHub Pages.
  base: './',
  plugins: [react()],
  test: { environment: 'jsdom', globals: true },
})
