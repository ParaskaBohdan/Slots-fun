import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1', // Примусово використовуємо IPv4
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        secure: false,      // <-- Важлива штука для локалки
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})