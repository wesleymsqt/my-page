# my-portfolio

Portfólio pessoal com cenas WebGL guiadas por scroll, num visual retrô anos 80:
fundo de fumaça em shader, um computador retrô em 3D, um carrossel curvo de
"filme" com os projetos, e grain + vinheta por cima de tudo.

Feito com [three.js](https://threejs.org) e [Vite](https://vitejs.dev), sem framework.

## Rodar localmente

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

## Editar o conteúdo

Tudo que é texto fica em **`src/content.js`**: nome, bio, e-mail, redes,
habilidades e a lista de projetos. Itens marcados com `[EDITAR]` são placeholders.

- **Projetos**: cada item vira um quadro no carrossel. Coloque a imagem em
  `public/projects/` e aponte `image: 'projects/arquivo.jpg'` (proporção ~16:10).
  Sem imagem, o site desenha um cartaz automático com o título e a `color`.
- **Foto**: troque o placeholder dentro de `.polaroid__photo` no `index.html`.
- **Modelos 3D**: o computador do hero é feito de primitivas em
  `src/scenes/hero.js` (`buildComputer`). Para usar um modelo seu, carregue um
  `.glb` com `GLTFLoader` e substitua o grupo retornado.

## Estrutura

| Arquivo | O que faz |
| --- | --- |
| `src/scenes/hero.js` | Fumaça em shader (fbm) + computador retrô com tela CRT |
| `src/scenes/carousel.js` | Carrossel curvo controlado por scroll, arraste, setas e bolinhas |
| `src/scenes/waves.js` | Linhas onduladas do fundo do contato |
| `src/main.js` | Preenche o conteúdo, grain, loop único e carregamento lazy das cenas |

## Desempenho e acessibilidade

- Cada cena só é carregada quando chega perto da tela e só renderiza enquanto visível.
- `devicePixelRatio` limitado (1.75, ou 1.5 no fundo do contato).
- `prefers-reduced-motion`: sem animações contínuas nem transições suaves.
- Sem WebGL, os projetos aparecem como uma lista em grade.

## Deploy

- **GitHub Pages**: o workflow em `.github/workflows/deploy.yml` publica a cada
  push na `main`. Ative em *Settings → Pages → Source: GitHub Actions*.
  O site fica em `https://wesleymsqt.github.io/my-portfolio/`.
- **Vercel/Netlify**: importe o repositório; build `npm run build`, saída `dist`.
