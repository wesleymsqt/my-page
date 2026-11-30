import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { createRenderer, fitToCanvas, damp, glslNoise, prefersReducedMotion } from '../lib/gl.js'

// Hero: fumaça em shader no fundo + computador retrô feito de primitivas.
// Os modelos são placeholders: troque `buildComputer()` por um GLTF quando tiver o seu.
export function createHero(canvas, { terminalLines = [] } = {}) {
  const renderer = createRenderer(canvas)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
  camera.position.set(0, 0.4, 9)

  // ── Fundo: fumaça (fbm com domain warping) ──────────────────
  const bgUniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uScroll: { value: 0 },
    uAspect: { value: 1 },
    uGlow: { value: new THREE.Vector2(0.7, 0.5) },
  }
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: bgUniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vUv;
        uniform float uTime, uScroll, uAspect;
        uniform vec2 uMouse, uGlow;
        ${glslNoise}
        void main() {
          vec2 p = vUv; p.x *= uAspect;
          float t = uTime * 0.045;
          vec2 m = (uMouse - 0.5) * 0.25;
          vec2 q = vec2(fbm(p * 1.6 + t + m), fbm(p * 1.6 - t * 1.3 + 4.1));
          vec2 r = vec2(fbm(p * 2.2 + 3.0 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p * 2.2 + 3.0 * q + vec2(8.3, 2.8) - t));
          float smoke = fbm(p * 1.8 + 2.6 * r);

          vec3 deep  = vec3(0.07, 0.05, 0.09);
          vec3 plum  = vec3(0.30, 0.20, 0.32);
          vec3 rose  = vec3(0.78, 0.60, 0.70);
          vec3 col = mix(deep, plum, smoothstep(0.2, 0.75, smoke));
          col = mix(col, rose, smoothstep(0.55, 0.95, smoke * (0.6 + length(r) * 0.5)) * 0.7);

          // brilho por trás do computador
          vec2 g = vUv - uGlow; g.x *= uAspect;
          col += vec3(0.55, 0.42, 0.55) * exp(-dot(g, g) * 4.5) * 0.55;

          // escurece nas bordas e ao rolar a página
          col *= 1.0 - smoothstep(0.35, 1.1, length((vUv - 0.5) * vec2(1.2, 1.5)));
          col *= 1.0 - uScroll * 0.65;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  )
  bg.frustumCulled = false
  bg.renderOrder = -1
  scene.add(bg)

  // ── Luzes ───────────────────────────────────────────────────
  scene.add(new THREE.HemisphereLight(0xffe9d6, 0x2a1830, 0.9))
  const key = new THREE.DirectionalLight(0xfff1dc, 2.2)
  key.position.set(-4, 5, 6)
  scene.add(key)
  const rim = new THREE.PointLight(0xd890ff, 30, 20)
  rim.position.set(3, 2, -3)
  scene.add(rim)

  // ── Computador ──────────────────────────────────────────────
  const terminal = createTerminal(terminalLines)
  const computer = buildComputer(terminal.texture)
  const pivot = new THREE.Group()
  pivot.add(computer)
  scene.add(pivot)

  // ── Estado ──────────────────────────────────────────────────
  const mouse = new THREE.Vector2(0.5, 0.5)
  const smoothMouse = new THREE.Vector2(0.5, 0.5)
  let scroll = 0
  let smoothScroll = 0
  let elapsed = 0
  let layout = { x: 1.9, y: -0.25, s: 1 }

  function onPointer(e) {
    mouse.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight)
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  function resize() {
    fitToCanvas(renderer, camera, canvas)
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1)
    bgUniforms.uAspect.value = aspect
    // Desktop: computador à direita. Mobile: centralizado e mais abaixo.
    if (aspect < 0.85) layout = { x: 0, y: -1.05, s: 0.58 }
    else if (aspect < 1.25) layout = { x: 1.2, y: -0.6, s: 0.8 }
    else layout = { x: 1.9, y: -0.25, s: 1 }
    pivot.scale.setScalar(layout.s)
    const glowX = 0.5 + (layout.x / 9) * 0.55
    bgUniforms.uGlow.value.set(aspect < 0.85 ? 0.5 : glowX, aspect < 0.85 ? 0.3 : 0.52)
  }

  function render(dt) {
    resize()
    const rect = canvas.getBoundingClientRect()
    scroll = THREE.MathUtils.clamp(-rect.top / Math.max(rect.height, 1), 0, 1)

    if (!prefersReducedMotion) elapsed += dt
    smoothMouse.x = damp(smoothMouse.x, mouse.x, 4, dt)
    smoothMouse.y = damp(smoothMouse.y, mouse.y, 4, dt)
    smoothScroll = damp(smoothScroll, scroll, 8, dt)

    bgUniforms.uTime.value = elapsed
    bgUniforms.uMouse.value.copy(smoothMouse)
    bgUniforms.uScroll.value = smoothScroll

    const mx = smoothMouse.x - 0.5
    const my = smoothMouse.y - 0.5
    pivot.position.set(layout.x, layout.y + Math.sin(elapsed * 0.8) * 0.06 + smoothScroll * 1.6, smoothScroll * 2.2)
    pivot.rotation.set(
      -0.08 - my * 0.18 + smoothScroll * 0.35,
      -0.42 + mx * 0.35 + smoothScroll * 0.9,
      Math.sin(elapsed * 0.5) * 0.015,
    )

    terminal.update(elapsed)
    computer.userData.screen.material.uniforms.uTime.value = elapsed
    renderer.render(scene, camera)
  }

  return {
    render,
    dispose() {
      window.removeEventListener('pointermove', onPointer)
      renderer.dispose()
    },
  }
}

// Texto digitado na tela CRT (canvas 2D → textura).
function createTerminal(lines) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 384
  const ctx = c.getContext('2d')
  const texture = new THREE.CanvasTexture(c)
  texture.colorSpace = THREE.SRGBColorSpace
  const full = lines.join('\n')
  let shown = -1

  function draw(count, cursorOn) {
    ctx.fillStyle = '#0b1a10'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.font = '500 30px "IBM Plex Mono", monospace'
    ctx.fillStyle = '#9dff9a'
    ctx.shadowColor = '#5dff6a'
    ctx.shadowBlur = 12
    const text = full.slice(0, count)
    const rows = text.split('\n')
    rows.forEach((row, i) => ctx.fillText(row, 34, 66 + i * 46))
    if (cursorOn) {
      const last = rows[rows.length - 1]
      const x = 34 + ctx.measureText(last).width + 4
      ctx.fillRect(x, 66 + (rows.length - 1) * 46 - 26, 16, 30)
    }
    ctx.shadowBlur = 0
    texture.needsUpdate = true
  }

  return {
    texture,
    update(t) {
      const typed = prefersReducedMotion ? full.length : Math.min(full.length, Math.floor(Math.max(0, t - 0.6) * 18))
      const cursor = Math.floor(t * 2) % 2 === 0
      const key = typed * 2 + (cursor ? 1 : 0)
      if (key !== shown) {
        shown = key
        draw(typed, cursor)
      }
    },
  }
}

function buildComputer(screenTexture) {
  const group = new THREE.Group()
  const beige = new THREE.MeshStandardMaterial({ color: 0xe6d6b8, roughness: 0.62, metalness: 0.02 })
  const beigeDark = new THREE.MeshStandardMaterial({ color: 0xc9b694, roughness: 0.7 })
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.5 })

  // Gabinete (base)
  const base = new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.55, 1.9, 4, 0.06), beige)
  base.position.set(0, -0.85, 0)
  group.add(base)
  // Drive de disquete + LED
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.02), dark)
  slot.position.set(0.55, -0.82, 0.955)
  group.add(slot)
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: 0xff4b3a }))
  led.position.set(-0.95, -0.82, 0.955)
  group.add(led)

  // Monitor
  const monitor = new THREE.Mesh(new RoundedBoxGeometry(2.1, 1.75, 1.6, 5, 0.12), beige)
  monitor.position.set(0, 0.4, -0.1)
  group.add(monitor)
  const back = new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.2, 0.8, 4, 0.1), beigeDark)
  back.position.set(0, 0.42, -1.05)
  group.add(back)
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(1.72, 1.36, 0.1, 3, 0.05), beigeDark)
  bezel.position.set(0, 0.45, 0.7)
  group.add(bezel)

  // Tela CRT com scanlines e curvatura
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.14, 1, 1),
    new THREE.ShaderMaterial({
      uniforms: { uMap: { value: screenTexture }, uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform sampler2D uMap;
        uniform float uTime;
        void main() {
          vec2 uv = vUv * 2.0 - 1.0;
          uv *= 1.0 + dot(uv, uv) * 0.06;
          uv = uv * 0.5 + 0.5;
          if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { gl_FragColor = vec4(0.02, 0.04, 0.03, 1.0); return; }
          vec3 col = texture2D(uMap, uv).rgb;
          col *= 0.82 + 0.18 * sin(uv.y * 380.0);
          col *= 0.96 + 0.04 * sin(uTime * 60.0);
          col += vec3(0.02, 0.07, 0.04) * (1.0 - length(vUv - 0.5));
          col *= 1.0 - pow(length(vUv - 0.5) * 1.25, 3.0);
          gl_FragColor = vec4(col * 1.25, 1.0);
        }
      `,
    }),
  )
  screen.position.set(0, 0.45, 0.756)
  group.add(screen)
  group.userData.screen = screen

  // Teclado (InstancedMesh: 1 draw call para todas as teclas)
  const keyboard = new THREE.Group()
  const kbBody = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.16, 0.85, 3, 0.04), beige)
  keyboard.add(kbBody)
  const cols = 14
  const rows = 4
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.13, 0.07, 0.13, 2, 0.02), beigeDark, cols * rows + 1)
  const m = new THREE.Matrix4()
  let i = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      m.makeTranslation(-1.04 + c * 0.16 + (r % 2) * 0.05, 0.1, -0.27 + r * 0.16)
      keys.setMatrixAt(i++, m)
    }
  }
  m.compose(new THREE.Vector3(0, 0.1, 0.36), new THREE.Quaternion(), new THREE.Vector3(6, 1, 1)) // barra de espaço
  keys.setMatrixAt(i, m)
  keyboard.add(keys)
  keyboard.position.set(0.1, -1.08, 1.75)
  keyboard.rotation.set(0.12, -0.08, 0)
  group.add(keyboard)

  return group
}
