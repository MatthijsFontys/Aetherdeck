import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative paths, so the build also works in a GitHub Pages subfolder.
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 2000 },
})
