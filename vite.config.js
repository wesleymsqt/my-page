import { defineConfig } from 'vite'

// GitHub Pages serve em /my-portfolio/ (nome do repo); Vercel/Netlify servem na raiz.
// O workflow de deploy define BASE_PATH=/<nome-do-repo>/ automaticamente.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  build: { target: 'es2020' },
})
