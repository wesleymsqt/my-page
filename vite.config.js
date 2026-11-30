import { defineConfig } from 'vite'

// GitHub Pages serve em /my-page/; Vercel/Netlify servem na raiz.
// O workflow de deploy define BASE_PATH=/my-page/.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  build: { target: 'es2020' },
})
