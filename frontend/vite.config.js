
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()], //react plugin vr vite
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5220',
        changeOrigin: true
      }
    }
  }
})
//react vraagt iets en vite stuurt het dan door naar backend