// ─────────────────────────────────────────────────────────────
//  CONTEÚDO DO SITE — edite só este arquivo para trocar textos,
//  projetos e links. Tudo marcado com [EDITAR] é placeholder.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Seu Nome', // [EDITAR]
  handle: 'wesleymsqt',
  role: 'Desenvolvedor criativo', // [EDITAR]
  heroTitle: ['Código, pixels', 'e um pouco de', 'nostalgia.'],
  heroHint: 'Role para ver os projetos',
  location: 'Brasil', // [EDITAR]
  email: 'voce@exemplo.com', // [EDITAR]
  // Texto curto que aparece na tela do computador retrô do hero
  terminal: ['> ola, mundo', '> carregando portfolio...', '> 100% OK', '> role para baixo_'],
  about: [
    // [EDITAR] Um parágrafo por item
    'Sou desenvolvedor e gosto de construir interfaces que parecem vivas: animações, WebGL e detalhes que fazem a pessoa parar e explorar.',
    'Aqui vai um resumo da sua trajetória, o que você estuda agora e o tipo de projeto que quer fazer a seguir.',
  ],
  skills: ['JavaScript', 'TypeScript', 'React', 'three.js', 'GLSL', 'Node.js'], // [EDITAR]
  socials: [
    { label: 'GitHub', url: 'https://github.com/wesleymsqt' },
    { label: 'LinkedIn', url: '#' }, // [EDITAR]
    { label: 'Instagram', url: '#' }, // [EDITAR]
  ],
}

// Cada projeto vira um quadro no carrossel de filme.
// image: arquivo dentro de public/ (ex.: 'projects/meu-app.jpg', proporção ~16:10).
// Sem image, o site gera um cartaz automático com o título e a cor.
export const projects = [
  // Capacita FullStack — https://github.com/wesleymsqt/capacita-FullStack
  {
    title: 'Miyabi Sushi',
    year: '2025',
    tags: ['Full stack', 'React', 'Express', 'Prisma'],
    url: 'https://github.com/wesleymsqt/capacita-FullStack/tree/main/sushi-restaurant-js',
    image: 'projects/sushi-restaurant.jpg',
    color: '#c92a2a',
  },
  {
    title: 'Café do Amanhã',
    year: '2025',
    tags: ['Front-end', 'React', 'Bootstrap'],
    url: 'https://github.com/wesleymsqt/capacita-FullStack/tree/main/coffee-code-js',
    image: 'projects/cafe-do-amanha.jpg',
    color: '#4a86e8',
  },
  {
    title: 'Projeto Um', // [EDITAR]
    year: '2026',
    tags: ['Web', 'three.js'],
    url: 'https://github.com/wesleymsqt',
    image: null,
    color: '#d9480f',
  },
  {
    title: 'Projeto Dois',
    year: '2026',
    tags: ['App', 'React'],
    url: '#',
    image: null,
    color: '#1971c2',
  },
  {
    title: 'Projeto Três',
    year: '2025',
    tags: ['API', 'Node.js'],
    url: '#',
    image: null,
    color: '#2b8a3e',
  },
  {
    title: 'Projeto Quatro',
    year: '2025',
    tags: ['Design', 'UI'],
    url: '#',
    image: null,
    color: '#e8b93c',
  },
  {
    title: 'Projeto Cinco',
    year: '2024',
    tags: ['Shader', 'GLSL'],
    url: '#',
    image: null,
    color: '#9c36b5',
  },
  {
    title: 'Projeto Seis',
    year: '2024',
    tags: ['Jogo', 'Canvas'],
    url: '#',
    image: null,
    color: '#0c8599',
  },
]
