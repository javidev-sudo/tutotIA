import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // host: true permite probar desde el celular en la misma red Wi‑Fi.
    host: true,
    proxy: {
      // Las llamadas a /api van al backend NestJS (evita problemas de CORS en desarrollo).
      '/api': process.env.API_URL ?? 'http://localhost:3000',
    },
  },
})
