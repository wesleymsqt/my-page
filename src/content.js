// ─────────────────────────────────────────────────────────────
//  CONTEÚDO DO SITE — edite só este arquivo para trocar textos,
//  projetos e links.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Wesley Mesquita',
  handle: 'wesleymsqt',
  role: 'Engenheiro de Computação · Mestrando em Engenharia Elétrica e de Computação',
  heroTitle: ['Código, pixels', 'e um pouco de', 'nostalgia.'],
  heroHint: 'Role para ver os projetos',
  location: 'Ceará, Brasil',
  email: 'wesleymsqt@alu.ufc.br',
  // Texto curto que aparece na tela do computador retrô do hero
  terminal: ['> ola, sou o Wesley', '> eng. computacao @UFC', '> mestrando em dados', '> role para baixo_'],
  about: [
    'Sou graduado em Engenharia de Computação pela Universidade Federal do Ceará (UFC) e atualmente curso mestrado em Engenharia Elétrica e de Computação.',
    'Atuo no desenvolvimento de plataformas web full stack e de soluções baseadas em inteligência artificial, aplicadas à pesquisa, à automação de processos e à análise de dados.',
    'Possuo produção acadêmica em artigos científicos nacionais e internacionais, com foco em Computação e Informática na Educação. Desenvolvo ferramentas para apoiar diferentes públicos, como pesquisadores e engenheiros, na organização e análise de informações, integrando modelos de linguagem, OCR e processamento de dados.',
  ],
  skills: [
    'JavaScript',
    'TypeScript',
    'React',
    'Next.js',
    'React Native',
    'three.js',
    'Node.js',
    'Laravel',
    'PHP',
    'Java',
    'C',
    'Python',
    'Ollama',
    'PostgreSQL',
    'MySQL',
    'Docker',
    'Git',
  ],
  socials: [
    { label: 'GitHub', url: 'https://github.com/wesleymsqt' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/wesleymsqt' },
    { label: 'Lattes', url: 'https://lattes.cnpq.br/4872224612084655' },
  ],
}

// Cada projeto vira um quadro no carrossel de filme.
// image: arquivo dentro de public/ (ex.: 'projects/meu-app.jpg', proporção ~16:10).
// Sem image, o site gera um cartaz automático com o título e a cor.
// repo (opcional): link do código, mostrado ao lado de "Ver projeto".
export const projects = [
  // Landing page 3D do Prof. Rhuan Nunes — https://github.com/wesleymsqt/landing-prof-rhuan
  {
    title: 'Prof. Rhuan Nunes',
    year: '2026',
    tags: ['Landing page', 'three.js', 'GSAP', 'Lenis'],
    url: 'https://wesleymsqt.github.io/landing-prof-rhuan/',
    repo: 'https://github.com/wesleymsqt/landing-prof-rhuan',
    image: 'projects/prof-rhuan.jpg',
    color: '#2448d8',
  },
  // Landing page 3D da Matriz Engenharia — https://github.com/wesleymsqt/landing-matriz-engenharia
  {
    title: 'Matriz Engenharia',
    year: '2026',
    tags: ['Landing page', 'three.js', 'GSAP', 'Lenis'],
    url: 'https://wesleymsqt.github.io/landing-matriz-engenharia/',
    repo: 'https://github.com/wesleymsqt/landing-matriz-engenharia',
    image: 'projects/matriz-engenharia.jpg',
    color: '#9b0008',
  },
  // Landing page 3D da Floricultura Ouro Verde — https://github.com/wesleymsqt/landing-floricultura
  {
    title: 'Floricultura Ouro Verde',
    year: '2026',
    tags: ['Landing page', 'three.js', 'GSAP', 'Lenis'],
    url: 'https://wesleymsqt.github.io/landing-floricultura/',
    repo: 'https://github.com/wesleymsqt/landing-floricultura',
    image: 'projects/floricultura.jpg',
    color: '#a3102a',
  },
  // Landing page 3D de escritório de advocacia — https://github.com/wesleymsqt/landing-advocacia
  {
    title: 'Advocacia 3D',
    year: '2026',
    tags: ['Landing page', 'three.js', 'GSAP', 'Lenis'],
    url: 'https://wesleymsqt.github.io/landing-advocacia/',
    repo: 'https://github.com/wesleymsqt/landing-advocacia',
    image: 'projects/advocacia.jpg',
    color: '#0a1224',
  },
  // Landing page 3D de energia solar — https://github.com/wesleymsqt/landing-energia-solar
  {
    title: 'Energia Solar 3D',
    year: '2026',
    tags: ['Landing page', 'three.js', 'GSAP', 'Lenis'],
    url: 'https://wesleymsqt.github.io/landing-energia-solar/',
    repo: 'https://github.com/wesleymsqt/landing-energia-solar',
    image: 'projects/energia-solar.jpg',
    color: '#131c30',
  },
  // janelAI — editais de pós, bolsas e seleções garimpados com IA — https://github.com/wesleymsqt/project-janelAI
  {
    title: 'janelAI',
    year: '2026',
    tags: ['Web', 'three.js', 'IA', 'GitHub Actions'],
    url: 'https://wesleymsqt.github.io/project-janelAI/',
    repo: 'https://github.com/wesleymsqt/project-janelAI',
    image: 'projects/janelai.jpg',
    color: '#2f6b3a',
  },
  // The Blog — blog com painel admin em Next.js
  {
    title: 'The Blog',
    year: '2026',
    tags: ['Full stack', 'Next.js', 'TypeScript', 'Drizzle'],
    url: 'https://github.com/wesleymsqt/project-blog',
    image: 'projects/the-blog.jpg',
    color: '#1e293b',
  },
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
  // my-projects — https://github.com/wesleymsqt/my-projects
  {
    title: 'SmartVolt',
    year: '2026',
    tags: ['Mobile', 'React Native', 'Expo', 'TypeScript'],
    url: 'https://github.com/wesleymsqt/my-projects/tree/main/projects-mobile/app-smartVolt',
    image: 'projects/smartvolt.jpg',
    color: '#4f7a5a',
  },
]
