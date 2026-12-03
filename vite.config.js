import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/Security-Operations/',
  plugins: [tailwindcss()],
  build: {
    target: 'es2022',
  },
});
