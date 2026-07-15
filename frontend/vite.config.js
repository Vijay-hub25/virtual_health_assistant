import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/users': { target: 'http://localhost:8080', changeOrigin: true },
      '/appointments': { target: 'http://localhost:8080', changeOrigin: true },
      '/prescriptions': { target: 'http://localhost:8080', changeOrigin: true },
      '/doctors': { target: 'http://localhost:8080', changeOrigin: true },
      '/chat': { target: 'http://localhost:8080', changeOrigin: true },
      '/medical-records': { target: 'http://localhost:8080', changeOrigin: true },
      '/medicines': { target: 'http://localhost:8080', changeOrigin: true },
      '/h2-console': { target: 'http://localhost:8080', changeOrigin: true },
    }
  }
})
