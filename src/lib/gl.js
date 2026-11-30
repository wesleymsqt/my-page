import * as THREE from 'three'

export const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Limita o devicePixelRatio: telas 3x custam 2.25x mais pixels que 2x e quase não se nota.
export function cappedDPR(cap = 1.75) {
  return Math.min(window.devicePixelRatio || 1, cap)
}

export function createRenderer(canvas, { alpha = false, antialias = true, dprCap = 1.75 } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha,
    antialias,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(cappedDPR(dprCap))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  return renderer
}

// Ajusta renderer + câmera ao tamanho do canvas no CSS.
export function fitToCanvas(renderer, camera, canvas) {
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (!w || !h) return false
  const size = renderer.getSize(new THREE.Vector2())
  if (size.x === w && size.y === h) return false
  renderer.setSize(w, h, false)
  if (camera.isPerspectiveCamera) {
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  return true
}

// Amortecimento independente de taxa de quadros.
export function damp(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt))
}

// Ruído GLSL compartilhado (value noise + fbm).
export const glslNoise = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.02; a *= 0.5; }
    return v;
  }
`
