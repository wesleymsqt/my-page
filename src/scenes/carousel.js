import * as THREE from 'three'
import { createRenderer, fitToCanvas, damp, prefersReducedMotion } from '../lib/gl.js'

// Carrossel curvo de "filme": os quadros ficam no lado de dentro de um cilindro
// e a câmera fica perto do centro, então a fita se curva na direção de quem vê.
// A posição vem do scroll da seção (sticky). Arrastar, setas e bolinhas só movem o scroll,
// assim existe uma única fonte de verdade.

const R = 6 // raio do cilindro
const CARD_W = 2.7
const CARD_H = 1.7
const GAP = 0.32
const STEP = (CARD_W + GAP) / R // ângulo entre quadros

export function createCarousel(canvas, { projects, section, onChange }) {
  const renderer = createRenderer(canvas, { alpha: true })
  renderer.setClearColor(0x000000, 0)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50)
  camera.position.set(0, 0, 2.6)

  const strip = new THREE.Group()
  scene.add(strip)

  const n = projects.length
  const velocity = { value: 0 }

  // ── Fita (faixa escura com furos) ───────────────────────────
  const totalAngle = n * STEP + 0.25
  const filmTex = makeFilmTexture()
  filmTex.wrapS = THREE.RepeatWrapping
    const film = new THREE.Mesh(
    bentPlane(totalAngle * R, CARD_H * 1.42, Math.max(64, n * 24), R + 0.02),
    makeCardMaterial(filmTex, velocity, { transparent: true, isFilm: true, repeatX: (totalAngle * R) / 0.9 }),
  )
  film.rotation.y = -((n - 1) * STEP) / 2
  strip.add(film)

  // ── Quadros dos projetos ────────────────────────────────────
  const cards = projects.map((p, i) => {
    const tex = makePosterTexture(p, i)
    const mesh = new THREE.Mesh(bentPlane(CARD_W, CARD_H, 32, R), makeCardMaterial(tex, velocity))
    // Quadro i fica em -i*STEP; o grupo gira +current*STEP para trazê-lo ao centro.
    mesh.rotation.y = -i * STEP
    mesh.userData.index = i
    strip.add(mesh)
    if (p.image) {
      new THREE.TextureLoader().load(resolveAsset(p.image), (t) => {
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 4
        mesh.material.uniforms.uMap.value = t
      })
    }
    return mesh
  })

  // ── Controle via scroll ─────────────────────────────────────
  let current = 0
  let target = 0
  let activeIndex = -1
  let enter = 0

  // Os primeiros ~35% de uma tela de scroll seguram o 1º quadro parado,
  // para a entrada não "pular" direto para o meio do carrossel (no celular
  // um único swipe percorre mais de uma tela).
  function scrollRange() {
    const lead = window.innerHeight * 0.35
    const top = section.offsetTop + lead
    const range = section.offsetHeight - window.innerHeight - lead
    return { top, range, perCard: range / Math.max(n - 1, 1) }
  }

  function readScroll() {
    const { top, range } = scrollRange()
    const p = THREE.MathUtils.clamp((window.scrollY - top) / Math.max(range, 1), 0, 1)
    target = p * (n - 1)
    // entrada: a fita "chega" girando enquanto a seção sobe na tela
    const rect = section.getBoundingClientRect()
    enter = THREE.MathUtils.clamp(1 - rect.top / window.innerHeight, 0, 1)
    section.style.setProperty('--enter', enter.toFixed(3))
  }

  function goTo(i) {
    const { top, perCard } = scrollRange()
    window.scrollTo({ top: top + THREE.MathUtils.clamp(i, 0, n - 1) * perCard + 1, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }

  // ── Arrastar = rolar ────────────────────────────────────────
  let drag = null
  const pointer = new THREE.Vector2()
  const raycaster = new THREE.Raycaster()

  function onDown(e) {
    drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId }
    canvas.setPointerCapture(e.pointerId)
    canvas.classList.add('is-dragging')
  }
  function onMove(e) {
    setPointer(e)
    if (!drag) return hover()
    const dx = e.clientX - drag.x
    drag.x = e.clientX
    drag.moved += Math.abs(dx)
    if (dx !== 0) {
      const { top, range, perCard } = scrollRange()
      const cardPx = canvas.clientWidth * 0.38
      // arrastar nunca leva para fora da seção
      const y = THREE.MathUtils.clamp(window.scrollY + (-dx / cardPx) * perCard, top, top + range)
      window.scrollTo({ top: y, behavior: 'instant' })
    }
  }
  function onUp(e) {
    canvas.classList.remove('is-dragging')
    if (drag && drag.moved < 6) click(e)
    drag = null
  }
  function setPointer(e) {
    const r = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
  }
  function pick() {
    raycaster.setFromCamera(pointer, camera)
    return raycaster.intersectObjects(cards, false)[0]?.object
  }
  function hover() {
    canvas.style.cursor = pick() ? 'pointer' : ''
  }
  function click(e) {
    setPointer(e)
    const hit = pick()
    if (!hit) return
    const i = hit.userData.index
    if (i !== Math.round(current)) return goTo(i)
    const url = projects[i].url
    if (url && url !== '#') window.open(url, '_blank', 'noopener')
  }

  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)

  function render(dt) {
    fitToCanvas(renderer, camera, canvas)
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1)
    // Em telas estreitas afasta a câmera para caber o quadro central.
    camera.position.z = aspect < 1 ? THREE.MathUtils.lerp(5.2, 2.6, aspect) : 2.6
    camera.fov = aspect < 1 ? 50 : 42
    camera.updateProjectionMatrix()

    readScroll()
    const prev = current
    current = prefersReducedMotion ? target : damp(current, target, 6, dt)
    const v = (current - prev) / Math.max(dt, 1e-3)
    velocity.value = damp(velocity.value, THREE.MathUtils.clamp(v, -6, 6), 10, dt)

    const intro = prefersReducedMotion ? 0 : (1 - easeOutCubic(enter)) * 1.4
    strip.rotation.y = current * STEP - intro
    strip.position.y = -0.15 + (1 - enter) * -0.6 * (prefersReducedMotion ? 0 : 1)
    strip.rotation.z = Math.sin(current * 0.6) * 0.015

    cards.forEach((c, i) => {
      const d = Math.abs(i - current)
      c.material.uniforms.uActive.value = THREE.MathUtils.clamp(1 - d, 0, 1)
    })

    const idx = Math.round(current)
    if (idx !== activeIndex) {
      activeIndex = idx
      onChange?.(idx)
    }

    renderer.render(scene, camera)
  }

  return {
    render,
    goTo,
    get index() {
      return activeIndex
    },
    dispose() {
      renderer.dispose()
    },
  }
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function resolveAsset(path) {
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}

// Plano curvado sobre o lado de dentro de um cilindro de raio `radius`.
// O centro do plano fica em (0,0,-radius) e as bordas se curvam para +z (para a câmera).
function bentPlane(width, height, segX, radius) {
  const g = new THREE.PlaneGeometry(width, height, segX, 1)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) / radius
    pos.setXYZ(i, Math.sin(a) * radius, pos.getY(i), -Math.cos(a) * radius)
  }
  g.computeVertexNormals()
  return g
}

function makeCardMaterial(map, velocity, { transparent = false, isFilm = false, repeatX = 1 } = {}) {
  return new THREE.ShaderMaterial({
    transparent,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: map },
      uActive: { value: isFilm ? 1 : 0 },
      uVel: velocity,
      uFilm: { value: isFilm ? 1 : 0 },
      uRepeat: { value: repeatX },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uVel;
      void main() {
        vUv = uv;
        vec3 p = position;
        // ondulação proporcional à velocidade de giro
        p.z += sin(uv.x * 3.14159) * uVel * 0.05;
        p.y += sin(uv.x * 6.2831 + p.x) * uVel * 0.015;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform sampler2D uMap;
      uniform float uActive, uVel, uFilm, uRepeat;
      void main() {
        vec2 uv = vec2(vUv.x * uRepeat, vUv.y);
        // leve aberração cromática ao girar rápido
        float s = uVel * 0.0025 * (1.0 - uFilm);
        vec4 c = texture2D(uMap, uv);
        c.r = texture2D(uMap, uv + vec2(s, 0.0)).r;
        c.b = texture2D(uMap, uv - vec2(s, 0.0)).b;
        if (uFilm > 0.5 && c.a < 0.5) discard;
        float edge = smoothstep(0.0, 0.02, vUv.x) * smoothstep(1.0, 0.98, vUv.x);
        vec3 col = c.rgb * mix(0.55, 1.0, uActive) * mix(mix(0.8, 1.0, edge), 1.0, uFilm);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
}

function makeFilmTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#0d0d10'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = '#1b1b22'
  ctx.fillRect(0, 22, c.width, 2)
  ctx.fillRect(0, c.height - 24, c.width, 2)
  ctx.globalCompositeOperation = 'destination-out'
  const hole = (y) => {
    ctx.beginPath()
    ctx.roundRect(40, y, 48, 22, 5)
    ctx.fill()
  }
  hole(0)
  hole(c.height - 22)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// Cartaz gerado quando o projeto ainda não tem imagem.
function makePosterTexture(p, i) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 645
  const ctx = c.getContext('2d')
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4

  const draw = () => {
    const base = p.color || '#555'
    const g = ctx.createLinearGradient(0, 0, c.width, c.height)
    g.addColorStop(0, shade(base, 0.25))
    g.addColorStop(1, shade(base, -0.45))
    ctx.fillStyle = g
    ctx.fillRect(0, 0, c.width, c.height)

    // grade retrô
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'
    ctx.lineWidth = 1
    for (let x = 0; x < c.width; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke() }
    for (let y = 0; y < c.height; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke() }

    // sol listrado
    ctx.save()
    ctx.beginPath()
    ctx.arc(c.width - 220, 250, 150, 0, Math.PI * 2)
    ctx.clip()
    ctx.fillStyle = 'rgba(255,236,200,0.85)'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.fillStyle = shade(base, -0.2)
    for (let k = 0; k < 6; k++) ctx.fillRect(0, 280 + k * 22, c.width, 4 + k * 2.4)
    ctx.restore()

    ctx.fillStyle = '#fff6e8'
    ctx.font = '500 26px "IBM Plex Mono", monospace'
    ctx.fillText(`${String(i + 1).padStart(2, '0')} — ${p.year || ''}`, 56, 86)
    ctx.font = '96px "DM Serif Display", serif'
    wrap(ctx, p.title, 56, c.height - 170, 640, 96)
    ctx.font = '500 24px "IBM Plex Mono", monospace'
    ctx.fillStyle = 'rgba(255,246,232,0.8)'
    ctx.fillText((p.tags || []).join('  ·  ').toUpperCase(), 56, c.height - 56)
    tex.needsUpdate = true
  }
  draw()
  // redesenha quando as fontes da web terminarem de carregar
  document.fonts?.ready.then(draw)
  return tex
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = String(text).split(' ')
  const lines = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w } else line = test
  }
  lines.push(line)
  lines.slice(-2).forEach((l, k, arr) => ctx.fillText(l, x, y - (arr.length - 1 - k) * lh))
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const f = (v) => Math.round(Math.min(255, Math.max(0, amt > 0 ? v + (255 - v) * amt : v * (1 + amt))))
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255)
  return `rgb(${r},${g},${b})`
}
