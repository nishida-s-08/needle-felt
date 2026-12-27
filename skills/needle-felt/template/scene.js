// The smallest complete scene: a robin on a snowy log. Replace it with yours.
import * as THREE from 'three'
import { felt, egg, limb, block, patch, bead, thread } from './felt.js'
import { keys } from './stage.js'
const BROWN = '#7c5f49', RED = '#c75331', CREAM = '#efe6d6'

export default {
  seconds: 6,                      // the length of the loop. The pose at the end must equal the pose at the start
  background: '#b9c2bd', center: [0, 1, 0], radius: 3.4, exposure: 1.45, poster: 1,
  sun: { from: [-5, 5, 4.5], color: '#ffe4bd', power: 3.2, size: 0.1 },
  build({ scene }) {
    // 1. make everything once
    scene.add(felt([block([0, 2.4, -2.4], [12, 8, 0.5], 0.2, '#a9b7b1')], { detail: 40, lump: 0.2, loose: 5 })) // the backdrop is wool too
    scene.add(felt([limb([-3.4, 0.25, 0], [3.4, 0.2, 0], 0.34, 0.3, '#6a5140'), egg([-0.9, 0.52, 0], [1.5, 0.1, 0.26], '#f5f5f4', { blend: 0.08 }), egg([1.5, 0.47, 0], [0.9, 0.09, 0.22], '#f5f5f4', { blend: 0.08 })], { detail: 110, lump: 0.08, loose: 200 }))
    const bird = new THREE.Group(), body = felt([egg([0, 0.55, 0], [0.52, 0.5, 0.56], BROWN), patch([0, 0.62, 0.45], [0.36, 0.4, 0.36], RED), patch([0, 0.16, 0.4], [0.36, 0.24, 0.42], CREAM, { soft: 0.03 }), limb([0, 0.55, -0.4], [0, 0.72, -0.98], 0.17, 0.09, '#5d4636')])
    const head = new THREE.Group(); head.position.set(0, 0.98, 0.1) // a part that turns is its own group, with its origin at the joint
    head.add(felt([egg([0, 0.17, 0], [0.4, 0.35, 0.38], BROWN), patch([0, 0.08, 0.32], [0.29, 0.26, 0.24], RED), limb([0, 0.12, 0.36], [0, 0.09, 0.54], 0.06, 0.018, '#3a2f29', { blend: 0.03 })], { seed: 2 }), bead([-0.18, 0.24, 0.325], 0.05), bead([0.18, 0.24, 0.325], 0.05))
    const wing = felt([egg([0, -0.2, -0.12], [0.09, 0.31, 0.38], '#5d4636', { turn: [0.5, 0, 0] })], { detail: 50 }), L = new THREE.Group(), R = new THREE.Group(); L.add(wing); R.add(wing.clone()); L.position.set(-0.5, 0.78, 0); R.position.set(0.5, 0.78, 0)
    for (const x of [-0.16, 0.16]) bird.add(thread([[x, 0.2, 0.05], [x, -0.05, 0.1], [x, -0.1, 0.3]], '#3a2f29', 0.025))
    bird.add(body, head, L, R); bird.rotation.y = 0.4; scene.add(bird)
    // 2. t is the time of the pose (12 a second), now is the exact time: use t for puppets and now for the camera
    return (t, now) => {
      const flap = t > 3.6 && t < 4.6 ? Math.abs(Math.sin((t - 3.6) * Math.PI * 4)) : 0
      bird.position.set(-0.1, 0.72 + flap * 0.1, 0); L.rotation.z = -flap * 1.1; R.rotation.z = flap * 1.1
      head.rotation.set(keys(t, [[0, 0], [2, 0], [2.3, 0.25], [2.8, 0], [6, 0]]), keys(t, [[0, 0], [0.6, 0], [0.8, -0.7], [1.7, -0.7], [1.9, 0.2], [5, 0.2], [5.4, 0], [6, 0]]), keys(t, [[0, 0], [0.8, 0.12], [1.7, 0.12], [1.9, 0], [6, 0]]))
      return { eye: [0.3 + 0.2 * Math.sin(now / 6 * Math.PI * 2), 1.7, 5.2], look: [0, 1.15, 0], fov: 28, focus: [0, 1.4, 0.4], aperture: 0.06, aspect: 1.1 }
    }
  },
}
