import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    // ⚡️ CORRECCIÓN DE PUERTO: Usar 8080/8081 para evitar conflictos del entorno
    port: 8080,
    host: '0.0.0.0',
    strictPort: true,
    proxy: {
      '/api': {
        // El Backend ahora correrá en 8081
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      }
    }
  }
});
