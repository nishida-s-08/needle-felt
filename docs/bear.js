// A sleepy bear fishes at dusk. A small fish peeks at him, tugs the line, and is gone when he wakes. Ten seconds, loops.
import * as THREE from 'three'
import { felt, ball, egg, limb, block, patch, bead, thread, random } from './felt.js'
import { keys } from './stage.js'
const T = 10, TAU = Math.PI * 2
const FUR = '#8a5836', TAN = '#d9bd97', DARK = '#35221c', RED = '#a8413a', CREAM = '#e9e1d2', SAGE = '#6f8a68', WOOD = '#c39a66', CAP = '#4a6f9a', POND = '#1f5f92', RIPPLE = '#7fa3b5'

function bear() {
  const g = new THREE.Group(), body = new THREE.Group()
  body.add(felt([egg([0, 0.56, 0], [0.47, 0.6, 0.43], FUR), patch([0, 0.62, 0.42], [0.29, 0.36, 0.2], TAN, { soft: 0.03 }),
    limb([-0.36, 0.88, 0.08], [-0.34, 0.66, 0.42], 0.15, 0.13, FUR, { blend: 0.07 }), limb([-0.34, 0.66, 0.42], [-0.1, 0.7, 0.6], 0.13, 0.125, FUR, { blend: 0.07 }),
    limb([0.36, 0.88, 0.08], [0.42, 0.7, 0.42], 0.15, 0.13, FUR, { blend: 0.07 }), limb([0.42, 0.7, 0.42], [0.23, 0.82, 0.66], 0.13, 0.125, FUR, { blend: 0.07 })], { detail: 90 }))
  const head = new THREE.Group(); head.position.set(0, 1.06, 0.03)
  head.add(felt([egg([0, 0.36, 0.02], [0.56, 0.46, 0.45], FUR), ball([-0.43, 0.7, -0.02], 0.17, FUR, { blend: 0.06 }), ball([0.43, 0.7, -0.02], 0.17, FUR, { blend: 0.06 }),
    patch([-0.44, 0.71, 0.14], [0.1, 0.1, 0.08], TAN), patch([0.44, 0.71, 0.14], [0.1, 0.1, 0.08], TAN), egg([0, 0.21, 0.42], [0.23, 0.165, 0.17], TAN, { blend: 0.06 })], { detail: 105, seed: 2 }))
  head.add(felt([egg([0, 0.3, 0.575], [0.085, 0.06, 0.05], DARK)], { detail: 20, loose: 200, lump: 0.01, fuzz: 0.015 }), thread([[-0.075, 0.165, 0.597], [-0.04, 0.14, 0.61], [0, 0.17, 0.622], [0.04, 0.14, 0.61], [0.075, 0.165, 0.597]], DARK, 0.011))
  head.add(felt([egg([0, 0.78, -0.02], [0.34, 0.12, 0.32], CAP), limb([0, 0.84, -0.02], [0.08, 1.06, -0.04], 0.27, 0.19, CAP, { blend: 0.04 }), limb([0.08, 1.06, -0.04], [0.36, 1.15, 0], 0.19, 0.12, CAP), limb([0.36, 1.15, 0], [0.6, 0.98, 0.06], 0.12, 0.07, CAP), ball([0.66, 0.88, 0.08], 0.11, '#dcae4e', { blend: 0.03 }),
    patch([0.03, 0.96, -0.03], [0.5, 0.045, 0.5], CREAM, { turn: [0, 0, -0.08] }), patch([0.42, 1.12, 0.02], [0.04, 0.19, 0.22], CREAM, { turn: [0, 0, 0.6] })], { detail: 110, seed: 4 }))
  const shut = new THREE.Group(), open = new THREE.Group(), lids = new THREE.Group(), lid = felt([egg([0, 0.042, -0.006], [0.074, 0.038, 0.062], FUR)], { detail: 18, lump: 0.01, loose: 200, fuzz: 0.015 })
  for (const s of [-1, 1]) {
    shut.add(thread([[s * 0.13, 0.355, 0.49], [s * 0.165, 0.322, 0.492], [s * 0.21, 0.318, 0.475], [s * 0.26, 0.345, 0.44]], DARK, 0.015))
    const b = bead([s * 0.205, 0.355, 0.455], 0.062), l = lid.clone(); l.position.copy(b.position); l.rotation.z = -s * 0.2; open.add(b); lids.add(l)
  }
  open.add(lids); head.add(shut, open)
  // rod: real wood beside the wool
  const rod = new THREE.Group(); rod.position.set(0.08, 0.77, 0.7); const dir = new THREE.Vector3(1.2, 0.85, 0.42), L = dir.length()
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, L + 0.4, 12), new THREE.MeshStandardMaterial({ color: '#b98d58', roughness: 0.6 }))
  stick.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); stick.position.copy(dir).multiplyScalar(0.5 - 0.2 / L); rod.add(stick)
  const tip = new THREE.Object3D(); tip.position.copy(dir); rod.add(tip)
  g.add(body, head, rod); return Object.assign(g, { body, head, rod, tip, shut, open, lids })
}

function boat() {
  // a hull with two pointed ends: what two eggs side by side have in common. The top edge is cut by one large egg, so it rises at the ends
  const g = new THREE.Group(), hull = (m, extra) => { const a = egg([0, 0.62, -0.58], [1.88 - m, 0.92 - m, 1.3 - m], SAGE), b = egg([0, 0.62, 0.58], [1.88 - m, 0.92 - m, 1.3 - m], SAGE); return { ...a, d: (x, y, z) => Math.max(a.d(x, y, z), b.d(x, y, z)), bound: [new THREE.Vector3(0, 0.62, 0), 1.75], ...extra } }
  g.add(felt([hull(0), { ...egg([0, 2.1, 0], [2.25, 1.72, 2.6], SAGE), dent: true, blend: 0.03 }, hull(0.13, { dent: true, blend: 0.04 })], { detail: 120, seed: 6, loose: 500, lump: 0.02 }))
  // a point of the hull at x, so far below the edge
  const at = (x, side, down) => { const y = 2.1 - 1.72 * Math.sqrt(1 - (x / 2.25) ** 2) - down; return [x, y, side * Math.max(0, 1.3 * Math.sqrt(Math.max(0, 1 - (x / 1.88) ** 2 - ((y - 0.62) / 0.92) ** 2)) - 0.58)] }
  const N = 22, X = (i) => 1.66 * Math.sin((i / N - 0.5) * Math.PI), rail = []
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) rail.push(limb(at(X(i), s, 0), at(X(i + 1), s, 0), 0.05, 0.05, WOOD, { blend: 0.02 }))
  g.add(felt(rail, { detail: 120, seed: 7, loose: 400, lump: 0.01 }))
  // planks: two stitched seams
  for (const s of [-1, 1]) for (const d of [0.17, 0.34]) for (let i = 0; i < 26; i++) { const x = -1.42 + d * 0.3 + i / 26 * (2.84 - d * 0.6), p = [0, 0.5, 1].map((k) => { const q = at(x + k * 0.07, s, d); q[2] += s * 0.035; return q }); g.add(thread(p, '#4b6349', 0.01)) }
  return g
}

function lantern() {
  const g = new THREE.Group(), glow = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 0.7, 0.14) })); glow.scale.y = 1.2; glow.userData.noShadow = true
  g.add(glow, felt([egg([0, 0.14, 0], [0.14, 0.05, 0.14], DARK), ball([0, 0.2, 0], 0.045, DARK, { blend: 0.03 }), egg([0, -0.14, 0], [0.13, 0.045, 0.13], DARK, { blend: 0.02 }), ...[0, 1, 2, 3].map((i) => { const a = i * TAU / 4 + 0.5, x = 0.115 * Math.cos(a), z = 0.115 * Math.sin(a); return limb([x, -0.14, z], [x, 0.14, z], 0.014, 0.014, DARK, { blend: 0.01 }) })], { detail: 60, lump: 0.01, fuzz: 0.015, loose: 300 }))
  return g
}

export default {
  seconds: T, background: '#4d5a78', wall: '#5b566a', center: [0.3, 0.9, -0.2], radius: 3.6, exposure: 1.6, poster: 3.3,
  sun: { from: [-5, 3.4, 3.6], color: '#ffc58e', power: 3.1, size: 0.1 }, sky: { power: 2.7, top: '#a5b2e0', side: '#d0b9c4', ground: '#5d5a6c' },
  build({ scene }) {
    // the set: sky, far shore, pond
    scene.add(felt([block([0, 3, -5.4], [20, 11, 0.6], 0.25, '#465c94'), patch([0, 0.9, -5.1], [15, 1.25, 1], '#b98a94', { soft: 0.7 }), patch([-1.5, 0.35, -5.1], [9, 1, 1], '#e8b183', { soft: 0.5 })], { detail: 60, lump: 0.2, loose: 4, scale: 0.75 }))
    scene.add(felt([egg([-3.6, -0.1, -4.2], [3, 1.25, 0.9], '#3c5a58'), egg([0.6, -0.2, -4.4], [3, 0.85, 0.8], '#4a6863', { blend: 0.3 }), egg([4.4, -0.1, -4.2], [3, 1.45, 0.9], '#3a5557', { blend: 0.3 })], { detail: 90, lump: 0.1, loose: 60, scale: 0.9 }))
    scene.add(felt([block([0, -0.5, -0.4], [15, 1, 8.4], 0.1, POND), patch([-1.2, 0, -2.9], [4.5, 0.4, 0.75], '#a98a8c', { soft: 0.5 }), patch([0.1, 0, 0.75], [1.7, 0.4, 0.6], '#2f4c62', { soft: 0.4 })], { detail: 100, lump: 0.05, loose: 40, scale: 0.85 }))
    const R = random(4), wave = felt([egg([0, 0, 0], [0.36, 0.016, 0.03], RIPPLE)], { detail: 44, lump: 0.01, loose: 300, fuzz: 0.02 })
    const waves = [[-1.9, 1.1], [-0.7, 1.6], [0.9, 1.7], [2.6, 1.4], [2.5, -0.5], [-2.3, -0.2], [1.5, -1.4], [-0.9, -1.8], [3.1, -1.9], [-2.9, 1.9]].map(([x, z]) => { const m = wave.clone(); m.scale.set(0.7 + R() * 0.7, 1, 1); scene.add(m); return { m, x, z, p: R() * TAU } })
    const pad = felt([egg([0, 0.02, 0], [0.3, 0.035, 0.26], '#58784f'), { ...limb([0.08, 0.02, 0.05], [0.4, 0.02, 0.3], 0.02, 0.1, '#000'), dent: true, blend: 0.02 }], { detail: 60, loose: 500, lump: 0.02 })
    const pads = [[-1.75, 1.45, 1, 0], [-1.25, 1.75, 0.7, 2], [2.75, -0.95, 1.05, 3.5], [2.2, -1.3, 0.75, 1]].map(([x, z, s, a]) => { const m = pad.clone(); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = a; scene.add(m); return m })
    const reed = (h, lean, seed) => felt([limb([0, -0.1, 0], [lean, h, 0], 0.028, 0.02, '#6b7a4a'), limb([lean * 0.9, h * 0.9, 0], [lean * 1.08, h * 1.14, 0], 0.062, 0.055, '#6a4530', { blend: 0.02 }), limb([0.05, -0.1, 0.03], [-0.25, h * 0.75, 0.05], 0.035, 0.012, '#5f7550', { blend: 0.02 })], { detail: 90, loose: 400, lump: 0.01, fuzz: 0.02, seed })
    const r1 = reed(1.5, 0.08, 1), r2 = reed(1.15, -0.12, 2); for (const [m, x, z, s, a] of [[r1, -2.25, -1.3, 1, 0], [r2, -2.5, -1.1, 1, 0.4], [r2, -2.0, -1.5, 0.85, 2.8], [r1, -2.8, -1.5, 0.9, 2.9], [r1, 3.0, -1.7, 1, 0.3], [r2, 2.7, -1.9, 1, 3], [r2, 3.3, -1.6, 1.1, 0]]) { const c = m.clone(); c.position.set(x, 0, z); c.scale.setScalar(s); c.rotation.y = a; scene.add(c) }
    const moon = felt([ball([0, 0, 0], 0.34, '#f0d9a0'), { ...egg([0.2, 0.1, 0], [0.29, 0.29, 0.8], '#f0d9a0'), dent: true, blend: 0.04 }], { detail: 60, lump: 0.02 }); moon.wool.castShadow = false; moon.position.set(2.1, 2.5, -4.6); moon.rotation.z = 0.3; scene.add(moon)
    const star = felt([ball([0, 0, 0], 0.035, '#f3dfa8')], { detail: 12, fuzz: 0.02, lump: 0, loose: 0 }); for (const [x, y, s] of [[-2.6, 3, 1], [-1.7, 2.55, 0.7], [-0.9, 3.2, 0.8], [1, 3.1, 0.7], [3, 3.2, 1], [2.9, 2.35, 0.7], [-3.1, 2.3, 0.7]]) { const c = star.clone(); c.position.set(x, y, -4.95); c.scale.setScalar(s); scene.add(c) }
    // the boat and who is in it
    const ship = new THREE.Group(), b = bear(), lamp = lantern(); ship.add(boat(), b); b.position.set(-0.12, 0.08, 0); b.rotation.y = 0.45
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.85, 10), new THREE.MeshStandardMaterial({ color: '#8a6440', roughness: 0.7 })); post.position.set(-1.12, 0.85, 0); const arm = post.clone(); arm.scale.y = 0.36; arm.rotation.z = Math.PI / 2; arm.position.set(-1.0, 1.24, 0)
    const hang = new THREE.Group(); hang.position.set(-0.88, 1.23, 0); lamp.position.y = -0.27; hang.add(lamp); ship.add(post, arm, hang); scene.add(ship)
    const bob = felt([ball([0, 0.04, 0], 0.085, RED), patch([0, -0.04, 0], [0.12, 0.08, 0.12], CREAM), limb([0, 0.1, 0], [0, 0.18, 0], 0.016, 0.014, CREAM, { blend: 0.01 })], { detail: 34, loose: 500, lump: 0.01, fuzz: 0.015 }); scene.add(bob)
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1, 6), new THREE.MeshStandardMaterial({ color: '#e6dcc6', roughness: 0.9 })); scene.add(line)
    const ring = felt(Array.from({ length: 24 }, (_, i) => limb([Math.cos(i / 24 * TAU) * 0.3, 0, Math.sin(i / 24 * TAU) * 0.3], [Math.cos((i + 1) / 24 * TAU) * 0.3, 0, Math.sin((i + 1) / 24 * TAU) * 0.3], 0.016, 0.016, '#a9bcc4', { blend: 0.01 })), { detail: 70, lump: 0.01, fuzz: 0.018, loose: 300 }), ring2 = ring.clone(); scene.add(ring, ring2)
    const fish = new THREE.Group(); fish.add(felt([egg([0, 0, 0], [0.17, 0.27, 0.19], '#cf7f45'), patch([0, -0.02, 0.17], [0.11, 0.24, 0.1], CREAM), egg([0, 0.12, -0.17], [0.03, 0.12, 0.09], '#b5632f', { blend: 0.04 }), egg([-0.18, -0.03, 0.03], [0.08, 0.05, 0.025], '#b5632f', { blend: 0.03, turn: [0, 0, 0.5] }), egg([0.18, -0.03, 0.03], [0.08, 0.05, 0.025], '#b5632f', { blend: 0.03, turn: [0, 0, -0.5] })], { detail: 56, loose: 700, seed: 8 }), bead([-0.112, 0.1, 0.128], 0.037), bead([0.112, 0.1, 0.128], 0.037)); scene.add(fish)
    const up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), c = new THREE.Vector3()

    return (t, now) => {
      const u = t / T * TAU, breath = Math.sin(u * 3), K = (...k) => keys(t, k)
      ship.position.set(-0.1, 0.02 + 0.02 * Math.sin(u * 2), 0); ship.rotation.set(0.02 * Math.sin(u * 2 + 1), -0.16, 0.02 * Math.sin(u * 2 + 0.4) + K([0, 0], [3.9, 0], [4.1, -0.03], [4.5, 0.015], [5, 0]))
      hang.rotation.z = -ship.rotation.z + 0.09 * Math.sin(u * 4)
      b.body.scale.set(1 + 0.008 * breath, 1 + 0.014 * breath, 1 + 0.012 * breath)
      // asleep, up with a start, looks at the float, nods off in two steps
      b.head.position.y = 1.06 + 0.012 * breath
      b.head.rotation.set(K([0, 0.3], [2, 0.3], [3.9, 0.36], [4.15, -0.14], [4.5, -0.02], [6.6, -0.02], [7.1, 0.22], [7.4, 0.22], [7.6, 0.06], [8.1, 0.06], [8.8, 0.3], [10, 0.3]) + 0.015 * breath,
        K([0, -0.2], [4.6, -0.2], [4.85, 0.2], [6.2, 0.2], [6.6, 0.1], [8.8, -0.2], [10, -0.2]), K([0, 0.2], [3.9, 0.2], [4.15, 0], [4.7, 0], [4.9, -0.1], [6.2, -0.1], [6.6, 0], [7.1, 0.1], [7.6, 0.03], [8.1, 0.03], [8.8, 0.2], [10, 0.2]))
      const awake = (t > 4 && t < 6.9) || (t > 7.5 && t < 7.95); b.open.visible = awake; b.shut.visible = !awake; b.lids.visible = t > 5.4 // wide awake at first, then the lids come down
      b.rod.rotation.z = K([0, 0], [2.9, 0], [3.05, -0.07], [3.3, 0], [3.55, 0], [3.7, -0.1], [3.95, 0], [4.15, 0.1], [4.6, 0.02], [6.6, 0.02], [7.2, 0], [10, 0])
      const pull = K([0, 0], [2.9, 0], [3.05, -0.09], [3.3, 0], [3.55, 0], [3.7, -0.13], [3.95, 0.02], [4.2, 0], [10, 0])
      bob.position.set(1.6, 0.03 + pull + 0.012 * Math.sin(u * 5), 0.75); bob.rotation.z = 0.12 * Math.sin(u * 5 + 1) + pull * 2
      fish.position.set(2.08, K([0, -0.45], [1.2, -0.45], [1.6, 0.1], [3.7, 0.1], [4, 0.1], [4.2, -0.45], [10, -0.45]) + (t > 1.6 && t < 4 ? 0.012 * Math.sin(u * 8) : 0), 0.8); fish.rotation.set(0.12, K([0, -0.9], [2.1, -0.9], [2.3, 0.1], [2.6, 0.1], [2.8, -0.8], [10, -0.9]), pull)
      const spread = (m, x, z, from, life) => { const k = (t - from) / life; m.visible = k > 0 && k < 0.72; if (m.visible) { m.position.set(x, 0.035 - k * k * 0.06, z); m.scale.set(0.35 + k * 0.6, 1, 0.35 + k * 0.6) } }
      if (t < 3) spread(ring, 2.08, 0.8, 1.25, 1.5); else spread(ring, 2.08, 0.8, 4.1, 1.6); if (t < 4.4) spread(ring2, 1.6, 0.75, 3, 1.2); else spread(ring2, 2.08, 0.8, 4.5, 1.7)
      for (const w of waves) w.m.position.set(w.x + 0.06 * Math.sin(u + w.p), 0.025 + 0.008 * Math.sin(u * 2 + w.p), w.z)
      pads.forEach((m, i) => { m.position.y = 0.012 + 0.008 * Math.sin(u * 2 + i) })
      ship.updateMatrixWorld(true); b.tip.getWorldPosition(a); c.set(bob.position.x, bob.position.y + 0.17, bob.position.z); line.scale.y = a.distanceTo(c); line.position.copy(a).add(c).multiplyScalar(0.5); line.quaternion.setFromUnitVectors(up, a.sub(c).normalize())
      return { eye: [0.35 + 0.25 * Math.sin(now / T * TAU), 2.15, 7.6], look: [0.35, 1.02, 0], fov: 26, focus: [0, 1.45, 0.5], aperture: 0.075, aspect: 1.25 }
    }
  },
}
