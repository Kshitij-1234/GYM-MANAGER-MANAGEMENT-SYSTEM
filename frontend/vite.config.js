import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // Ensures relative asset paths when loaded inside Electron desktop
  server: {
    host: true, // Exposes server to local Wi-Fi network (for mobile)
    port: 5173,
  },
})
