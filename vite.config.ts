import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: funciona em https://<usuario>.github.io/<repositorio>/ com HashRouter.
export default defineConfig({
  base: './',
  plugins: [react()],
})
