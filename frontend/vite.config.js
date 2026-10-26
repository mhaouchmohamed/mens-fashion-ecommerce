import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // NOUVEAU

export default defineConfig({
  plugins: [react(),
     tailwindcss()], // NOUVEAU : tailwindcss()
})