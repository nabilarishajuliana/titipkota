import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'   // ← tambah ini

export default defineConfig({
  plugins: [react(), tailwindcss()],            // ← tambah tailwindcss()
})