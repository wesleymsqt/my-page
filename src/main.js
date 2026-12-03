import './styles/main.css'
import { profile, projects } from './content.js'

const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]

// ── Conteúdo (vem de content.js) ───────────────────────────────
function fillContent() {
  $$('[data-handle]').forEach((el) => (el.textContent = profile.handle))
  $$('[data-name]').forEach((el) => (el.textContent = profile.name))
  $$('[data-role]').forEach((el) => (el.textContent = `${profile.name} — ${profile.role}`))
  $('[data-hero-title]').innerHTML = profile.heroTitle.map((l) => `<span>${escape(l)}</span>`).join('')
  $('[data-hero-hint]').textContent = profile.heroHint
  $$('[data-mail]').forEach((el) => (el.href = `mailto:${profile.email}`))
  $$('[data-mail-text]').forEach((el) => (el.textContent = profile.email))
  $('[data-about]').innerHTML = profile.about.map((p) => `<p>${escape(p)}</p>`).join('')
  $('[data-skills]').innerHTML = profile.skills.map((s) => `<li>${escape(s)}</li>`).join('')
  $('[data-location]').textContent = profile.location
  $('[data-socials]').innerHTML = profile.socials
    .map((s) => `<li><a href="${encodeURI(s.url)}" target="_blank" rel="noopener">${escape(s.label)}</a></li>`)
    .join('')
  $('[data-year]').textContent = new Date().getFullYear()
  $('[data-work-list]').innerHTML = projects
    .map(
      (p) =>
        `<li><a href="${encodeURI(p.url || '#')}" target="_blank" rel="noopener"><strong>${escape(p.title)}</strong><br>${escape(
          [p.year, ...(p.tags || [])].join(' · '),
        )}</a></li>`,
    )
    .join('')
}

function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

// ── Grain: textura de ruído gerada uma vez e animada só com CSS ──
function makeGrain() {
  const c = document.createElement('canvas')
  c.width = c.height = 180
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(c.width, c.height)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  document.documentElement.style.setProperty('--grain-url', `url(${c.toDataURL()})`)
}

// ── Loop único: só renderiza as cenas visíveis ─────────────────
const scenes = new Map() // canvas -> { instance, visible }
let last = performance.now()

function loop(now) {
  const dt = Math.min((now - last) / 1000, 1 / 20)
  last = now
  for (const s of scenes.values()) if (s.visible && s.instance) s.instance.render(dt)
  requestAnimationFrame(loop)
}

// Carrega o módulo da cena só quando o canvas chega perto da tela (lazy).
function mountLazy(canvas, load, rootMargin = '200px') {
  const entry = { instance: null, visible: false, loading: false }
  scenes.set(canvas, entry)
  new IntersectionObserver(
    async ([e]) => {
      entry.visible = e.isIntersecting
      if (e.isIntersecting && !entry.instance && !entry.loading) {
        entry.loading = true
        entry.instance = await load()
      }
    },
    { rootMargin },
  ).observe(canvas)
}

function setupWork() {
  const section = $('.work')
  const titleEl = $('[data-work-title]')
  const metaEl = $('[data-work-meta]')
  const dotsEl = $('[data-dots]')
  let carousel = null

  dotsEl.innerHTML = projects
    .map((p, i) => `<button role="tab" aria-label="${escape(p.title)}" aria-selected="false" data-i="${i}"></button>`)
    .join('')
  dotsEl.addEventListener('click', (e) => {
    const i = e.target.closest('button')?.dataset.i
    if (i != null) carousel?.goTo(+i)
  })
  $('[data-prev]').addEventListener('click', () => carousel?.goTo(carousel.index - 1))
  $('[data-next]').addEventListener('click', () => carousel?.goTo(carousel.index + 1))

  let swapTimer
  function onChange(i) {
    const p = projects[i]
    $$('button', dotsEl).forEach((b, k) => b.setAttribute('aria-selected', String(k === i)))
    titleEl.classList.add('is-swapping')
    clearTimeout(swapTimer)
    swapTimer = setTimeout(() => {
      titleEl.textContent = p.title
      const link = p.url && p.url !== '#' ? ` · <a href="${encodeURI(p.url)}" target="_blank" rel="noopener">Ver projeto ↗</a>` : ''
      const repo = p.repo ? ` · <a href="${encodeURI(p.repo)}" target="_blank" rel="noopener">Código ↗</a>` : ''
      metaEl.innerHTML = `${escape([p.year, ...(p.tags || [])].join(' · '))}${link}${repo}`
      titleEl.classList.remove('is-swapping')
    }, 180)
  }

  mountLazy($('.work__canvas'), async () => {
    const { createCarousel } = await import('./scenes/carousel.js')
    carousel = createCarousel($('.work__canvas'), { projects, section, onChange })
    return carousel
  }, '250% 0px')
}

// ── Saída do hero: o conteúdo some e a cena escurece conforme rola,
// assim a passagem para o carrossel é gradual (e o texto não fica por baixo da nav).
function setupHeroExit() {
  const hero = $('.hero')
  let queued = false
  const update = () => {
    queued = false
    const p = Math.min(Math.max(window.scrollY / Math.max(hero.offsetHeight, 1), 0), 1)
    hero.style.setProperty('--out', p.toFixed(3))
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!queued) {
        queued = true
        requestAnimationFrame(update)
      }
    },
    { passive: true },
  )
  update()
}

// Fica aqui (e não em lib/gl.js) para o three.js não entrar no bundle inicial.
function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

fillContent()
makeGrain()
setupHeroExit()

if (hasWebGL()) {
  // O hero carrega já; carrossel e contato só quando estiverem perto.
  mountLazy($('.hero__canvas'), async () => {
    const { createHero } = await import('./scenes/hero.js')
    return createHero($('.hero__canvas'), { terminalLines: profile.terminal })
  }, '0px')
  setupWork()
  mountLazy($('.contact__canvas'), async () => {
    const { createWaves } = await import('./scenes/waves.js')
    return createWaves($('.contact__canvas'))
  })
  requestAnimationFrame(loop)
} else {
  document.documentElement.classList.add('no-webgl')
  $('[data-work-title]').textContent = 'Projetos'
}
