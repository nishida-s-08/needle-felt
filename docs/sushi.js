// A cat at the conveyor-belt sushi counter. Eight seconds, loops: four plates pass, then the same four again.
import * as THREE from 'three'
import { felt, ball, egg, limb, block, patch, bead, thread, random } from './felt.js'
import { keys } from './stage.js'
const T = 8, GAP = 1.75, N = 4, C = '#8d8a86', D = '#66625f', K = '#f2ece0', PINK = '#d98f86', RICE = '#f4f0e6'

/* real wood beside the wool: the contrast makes the wool look like wool */
function wood(w, h, d, color, seed) { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'), R = random(seed); g.fillStyle = color; g.fillRect(0, 0, 1024, 256); for (let i = 0; i < 260; i++) { const y = R() * 256, a = R() * 4, b = 3 + R() * 9; g.strokeStyle = R() < 0.55 ? `rgba(58,30,12,${0.05 + R() * 0.13})` : `rgba(255,226,180,${0.04 + R() * 0.08})`; g.lineWidth = 0.6 + R() * 2.4; g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x * 0.004 + a) * b + Math.sin(x * 0.013 + a * 2) * 1.5); g.stroke() } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.6, roughness: 0.62 })); return m }

const rice = (y = 0) => [egg([0, 0.2 + y, 0], [0.4, 0.2, 0.22], RICE), ...Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, h = -0.6 + (i % 9) * 0.13, r = Math.sqrt(1 - h * h); return egg([Math.cos(a) * 0.4 * r, 0.2 + y + h * 0.2, Math.sin(a) * 0.22 * r], [0.045, 0.026, 0.026], '#fffdf6', { turn: [0, a * 1.7, 0.4], blend: 0.012 }) })]
const top = (color, line, n) => [egg([0, 0.42, 0], [0.5, 0.1, 0.24], color, { blend: 0.03 }), egg([0.42, 0.33, 0], [0.12, 0.1, 0.19], color, { blend: 0.1 }), egg([-0.42, 0.33, 0], [0.12, 0.1, 0.19], color, { blend: 0.1 }), ...Array.from({ length: n }, (_, i) => patch([-0.36 + i * 0.72 / (n - 1), 0.44, 0], [0.018, 0.2, 0.3], line, { turn: [0, 0.5, 0.25], soft: 0.02 }))]
const sushi = [
  () => felt([...rice(), ...top('#e8763f', '#f8d9bd', 6)], { detail: 84, lump: 0.02 }),
  () => felt([...rice(), block([0, 0.44, 0], [0.92, 0.17, 0.44], 0.05, '#eebc3e', { blend: 0.02 }), block([0, 0.33, 0], [0.17, 0.46, 0.53], 0.05, '#27332a', { blend: 0.01 })], { detail: 84, lump: 0.02 }),
  () => felt([...rice(), ...top('#b8333a', '#d8686a', 5)], { detail: 84, lump: 0.02 }),
  () => { const g = new THREE.Group(), roll = felt([limb([0, 0.13, 0], [0, 0.29, 0], 0.25, 0.25, '#27332a'), patch([0, 0.56, 0], [0.205, 0.2, 0.205], RICE), patch([0, 0.56, 0], [0.085, 0.24, 0.085], '#c9423f')], { detail: 52, lump: 0.02 }); for (const [x, z] of [[-0.27, 0.1], [0.27, 0.12]]) { const r = roll.clone(); r.position.set(x, 0, z); r.rotation.y = x * 9; g.add(r) } return g },
]
const plate = (c) => felt([egg([0, 0.05, 0], [0.68, 0.07, 0.56], c), ...Array.from({ length: 20 }, (_, i) => { const a = i * Math.PI / 10, b = a + Math.PI / 10; return limb([Math.cos(a) * 0.66, 0.1, Math.sin(a) * 0.54], [Math.cos(b) * 0.66, 0.1, Math.sin(b) * 0.54], 0.05, 0.05, K, { blend: 0.05 }) })], { detail: 60, lump: 0.02, loose: 350 })

function cat() { const g = new THREE.Group(), body = felt([egg([0, 0.55, 0], [0.78, 0.95, 0.56], C), patch([0, 0.75, 0.5], [0.4, 0.6, 0.3], K)], { detail: 70, loose: 500 }), head = new THREE.Group(); head.position.set(0, 1.42, 0.12)
  head.add(felt([egg([0, 0.38, 0], [0.8, 0.66, 0.62], C), egg([-0.15, 0.19, 0.56], [0.2, 0.15, 0.14], K, { blend: 0.08 }), egg([0.15, 0.19, 0.56], [0.2, 0.15, 0.14], K, { blend: 0.08 }), limb([-0.44, 0.78, 0], [-0.62, 1.3, 0], 0.28, 0.05, C, { blend: 0.1 }), limb([0.44, 0.78, 0], [0.62, 1.3, 0], 0.28, 0.05, C, { blend: 0.1 }), patch([-0.55, 1.0, 0.2], [0.12, 0.23, 0.13], PINK, { turn: [0, 0, 0.32] }), patch([0.55, 1.0, 0.2], [0.12, 0.23, 0.13], PINK, { turn: [0, 0, -0.32] }), patch([0, 0.98, 0.3], [0.055, 0.24, 0.4], D, { soft: 0.03 }), patch([-0.2, 0.95, 0.3], [0.045, 0.2, 0.4], D, { soft: 0.03 }), patch([0.2, 0.95, 0.3], [0.045, 0.2, 0.4], D, { soft: 0.03 }), patch([-0.8, 0.36, 0.2], [0.24, 0.04, 0.3], D, { soft: 0.03 }), patch([0.8, 0.36, 0.2], [0.24, 0.04, 0.3], D, { soft: 0.03 }), patch([0, 0.12, 0.5], [0.42, 0.2, 0.3], K, { soft: 0.03 }), egg([0, 0.3, 0.68], [0.065, 0.045, 0.045], PINK, { blend: 0.02 })], { detail: 110 }))
  const eyes = []; for (const x of [-0.31, 0.31]) { const e = new THREE.Group(); e.position.set(x, 0.43, 0.49); e.add(bead([0, 0, 0], 0.155, '#d9a531'), bead([0, 0, 0.058], 0.122)); head.add(e); eyes.push(e) }
  head.add(thread([[-0.12, 0.13, 0.69], [-0.06, 0.105, 0.72], [0, 0.17, 0.71], [0.06, 0.105, 0.72], [0.12, 0.13, 0.69]], '#4a3a34', 0.013)); for (const s of [-1, 1]) for (const k of [0, 1, 2]) head.add(thread([[s * 0.3, 0.21 - k * 0.04, 0.66], [s * 0.6, 0.25 - k * 0.07, 0.72], [s * 0.92, 0.27 - k * 0.12, 0.66]], '#f4efe6', 0.007))
  const paw = () => { const p = felt([limb([0, 0, 0], [0, -0.02, 0.62], 0.2, 0.17, C), egg([0, -0.03, 0.72], [0.21, 0.15, 0.2], K, { blend: 0.08 })], { detail: 50 }); for (const x of [-0.07, 0.07]) p.add(thread([[x, 0.08, 0.83], [x, 0.0, 0.93], [x, -0.08, 0.91]], '#8a7d72', 0.012)); return p }, L = paw(), R = paw(); L.position.set(-0.52, 0.98, 0.4); R.position.set(0.52, 0.98, 0.4); g.add(body, head, L, R); return Object.assign(g, { head, eyes, L, R }) }

export default {
  seconds: T, background: '#c9b9a0', center: [0, 1.4, -0.2], radius: 4.6, poster: 2.2, exposure: 1.6,
  sun: { from: [-4.5, 6, 5], color: '#ffe3b8', power: 3.2, size: 0.1 },
  build({ scene }) {
    const wall = felt([block([0, 3, -2.6], [13, 7.5, 0.4], 0.15, '#d9c7a6')], { detail: 40, lump: 0.12, loose: 4, scale: 0.8 }); scene.add(wall)
    // short curtains of the shop
    const cloth = felt([block([0, -0.62, 0], [1.42, 1.3, 0.12], 0.05, '#2f4c6b'), patch([0, -0.68, 0.1], [0.3, 0.3, 0.2], K), patch([0, -0.68, 0.1], [0.2, 0.2, 0.3], '#2f4c6b')], { detail: 110, lump: 0.07, loose: 60 }); for (let i = 0; i < 5; i++) { const n = cloth.clone(); n.position.set(-3 + i * 1.5, 4.15, -1.9); n.rotation.set(0.04 * (i % 2), 0.05 * (i % 3 - 1), 0); scene.add(n) } const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 12, 24).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7d5433', roughness: 0.6 })); rod.position.set(0, 4.2, -1.9); scene.add(rod)
    const back = wood(12, 1, 0.5, '#b98755', 3); back.position.set(0, 0.32, -0.12); const front = wood(12, 0.98, 0.5, '#c4935e', 4); front.position.set(0, 0.22, 2.15); scene.add(back, front)
    const belt = felt([block([0, 0.4, 1.02], [12, 0.24, 1.8], 0.06, '#4d4a4e')], { detail: 80, lump: 0.03, loose: 25 }); scene.add(belt)
    const colors = ['#c65a4c', '#5f8f86', '#d8a441', '#7b83a8'], four = colors.map((c, i) => { const g = new THREE.Group(), s = sushi[i](); s.position.y = 0.09; s.scale.setScalar(1.12); s.rotation.y = -0.38; g.add(plate(c), s); return g }), plates = [...four, ...four.map((g) => g.clone())]; scene.add(...plates)
    const c = cat(); c.position.set(0, 0.1, -0.95); scene.add(c); const mod = (a, b) => ((a % b) + b) % b
    return (t, now) => {
      plates.forEach((p, i) => { p.position.set(mod(i * GAP + t / T * N * GAP, N * 2 * GAP) - N * GAP, 0.51, 1.02) })
      // the cat follows the salmon, then turns back and taps for the next plate
      const look = keys(t, [[0, 0], [2.2, 0.5], [2.7, 0.52], [3.3, -0.5], [4.3, -0.42], [6.6, -0.02], [8, 0]])
      c.head.rotation.set(0.2 + keys(t, [[0, 0.04], [2.4, 0], [3, -0.12], [3.6, 0.02], [8, 0.04]]), look, look * -0.12); c.eyes.forEach((e) => { e.rotation.y = look * 0.45; e.rotation.x = 0.28; e.scale.y = t > 2.8 && t < 3.01 ? 0.12 : 1 })
      const tap = keys(t, [[0, 0], [5.2, 0], [5.6, 1], [5.9, 0.35], [6.15, 1], [6.45, 0.35], [6.9, 0], [8, 0]]); c.R.rotation.x = -0.55 * tap; c.R.rotation.y = -0.25 * tap; c.L.rotation.x = 0.02
      const a = Math.sin(now / T * 2 * Math.PI); return { eye: [0.25 + a * 0.2, 2.9, 8.2], look: [0, 1.62, 0], fov: 27, focus: [0, 1.5, 0.45], aperture: 0.075, aspect: 1.2 }
    }
  },
}
