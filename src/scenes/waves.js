import * as THREE from 'three'
import { createRenderer, fitToCanvas, damp, glslNoise, prefersReducedMotion } from '../lib/gl.js'

// Fundo do contato: linhas horizontais distorcidas por ruído e pelo mouse.
export function createWaves(canvas) {
  const renderer = createRenderer(canvas, { antialias: false, dprCap: 1.5 })
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
  }
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vUv;
        uniform float uTime;
        uniform vec2 uRes, uMouse;
        ${glslNoise}
        void main() {
          vec2 uv = vUv;
          float aspect = uRes.x / uRes.y;
          vec2 m = uv - uMouse; m.x *= aspect;
          float bump = exp(-dot(m, m) * 10.0);
          float n = fbm(vec2(uv.x * 2.2 * aspect, uv.y * 1.3) + uTime * 0.08);
          float y = uv.y + (n - 0.5) * 0.18 + bump * 0.06 * sin(uv.x * 30.0 - uTime * 2.0);
          float lines = 46.0;
          float f = abs(fract(y * lines) - 0.5) / fwidth(y * lines);
          float line = 1.0 - clamp(f - 0.4, 0.0, 1.0);
          vec3 warm = mix(vec3(0.95, 0.55, 0.35), vec3(0.75, 0.45, 0.85), uv.x);
          float fade = smoothstep(0.0, 0.35, uv.y) * smoothstep(1.0, 0.55, uv.y);
          vec3 col = vec3(0.07, 0.05, 0.085) + warm * line * fade * (0.22 + bump * 0.5);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
    }),
  )
  if (quad.material.extensions) quad.material.extensions.derivatives = true
  scene.add(quad)

  const mouse = new THREE.Vector2(0.5, 0.5)
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect()
    mouse.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height)
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  let t = 0

  return {
    render(dt) {
      fitToCanvas(renderer, camera, canvas)
      uniforms.uRes.value.set(canvas.clientWidth, canvas.clientHeight)
      if (!prefersReducedMotion) t += dt
      uniforms.uTime.value = t
      uniforms.uMouse.value.x = damp(uniforms.uMouse.value.x, mouse.x, 3, dt)
      uniforms.uMouse.value.y = damp(uniforms.uMouse.value.y, mouse.y, 3, dt)
      renderer.render(scene, camera)
    },
    dispose() {
      window.removeEventListener('pointermove', onMove)
      renderer.dispose()
    },
  }
}
