import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Запросы к /api перенаправляются на Spring Boot.
const proxy = { '/api': 'http://localhost:8080' };
export default defineConfig({ plugins: [react()], server: { port: 5173, strictPort: true, proxy }, preview: { proxy } });
