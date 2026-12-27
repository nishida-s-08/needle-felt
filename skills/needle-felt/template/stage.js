// stage.js: a small table-top set. Light, camera, stop-motion clock, the player in the page and the frames for make.mjs.
import * as THREE from 'three'
import { LongExposure } from './long-exposure.js'
import { boil, layer, setShells } from './felt.js'

function softboxes(r, boxes, wall) { const e = new THREE.Scene(); e.background = new THREE.Color(wall); for (const [x, y, z, w, h, k, c = '#fff1dc'] of boxes) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m) } const p = new THREE.PMREMGenerator(r), t = p.fromScene(e, 0.02).texture; p.dispose(); return t }

/** Puts a scene (see scene.js) into an element. Returns { draw(t), pause(yes), stop(), camera, scene } */
export function play(box, S, { auto = true, still = false, drag = true, ratio = Math.min(devicePixelRatio, 2) } = {}) {
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 200), hold = 1 / (S.poses ?? 12), T = S.seconds ?? 8
  box.append(r.domElement); r.domElement.style.cssText = 'display:block;width:100%;height:100%'; scene.background = new THREE.Color(S.background ?? '#cfc6b6'); scene.environment = softboxes(r, S.boxes ?? [[-5, 6, 5, 5, 5, 9], [7, 3, 1, 4, 6, 2.5, '#dfe8ff'], [0, -5, 0, 30, 30, 0.7, '#3c2f24']], S.wall ?? '#6b5d4c'); scene.environmentIntensity = 0.8
  const pose = S.build({ scene, THREE }), ph = new LongExposure(r, scene, { center: S.center ?? [0, 1, 0], radius: S.radius ?? 5, exposure: S.exposure ?? 1.1, bloom: S.bloom ?? 0.06, grain: 0.01, ...(S.sun && { sun: S.sun }), ...(S.sky && { sky: S.sky }) })
  scene.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial && !o.isInstancedMesh && !o.userData.noShadow) o.castShadow = o.receiveShadow = true })
  let nth = 0; scene.onBeforeRender = () => { layer.value = (++nth * 0.6180339887) % 1 }
  let turn = 0, tilt = 0, tt = 0, tl = 0, scale = ratio; const e = new THREE.Vector3(), l = new THREE.Vector3(), d = new THREE.Vector3(), sph = new THREE.Spherical()
  const wide = [0, 0], size = () => { wide[0] = box.clientWidth; wide[1] = box.clientHeight; const w = box.clientWidth, h = box.clientHeight; r.setPixelRatio(scale); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }; size()
  // move the puppets to a held pose, the camera to the exact time
  const put = (t) => { const k = Math.floor(t / hold + 1e-6), p = pose(k * hold, t); boil.value = (k * 7.31) % 97; e.set(...p.eye); l.set(...(p.look ?? [0, 1, 0])); const wide = p.aspect ?? 1.2, f = p.fov ?? 28; cam.fov = cam.aspect < wide ? 2 * Math.atan(Math.tan(f * Math.PI / 360) * wide / cam.aspect) * 180 / Math.PI : f; cam.updateProjectionMatrix()
    sph.setFromVector3(d.copy(e).sub(l)); sph.theta -= turn; sph.phi = Math.min(1.5, Math.max(0.5, sph.phi - tilt)); cam.position.setFromSpherical(sph).add(l); cam.lookAt(l); const focus = p.focus ? d.set(...p.focus).sub(cam.position).dot(cam.getWorldDirection(new THREE.Vector3())) : cam.position.distanceTo(l); return { focus, aperture: p.aperture ?? 0.05, sun: p.sun, sky: p.sky } }
  const draw = (t, samples = 48) => { nth = 0; ph.frame(cam, () => put(t), t, { samples }) }
  const api = { draw, camera: cam, scene, renderer: r, seconds: T, pause(v) { held = v }, stop() { on = false; ro.disconnect(); ph.dispose(); r.dispose(); r.forceContextLoss(); r.domElement.remove() } }; let on = true, held = false
  const ro = new ResizeObserver(() => { if (auto && (box.clientWidth !== wide[0] || box.clientHeight !== wide[1])) { size(); n = -1; draw(api.time, still ? 48 : 12) } }); ro.observe(box)
  if (!auto) return api
  // In the page: one pose is on screen while the next one is being exposed. The held poses of stop motion pay for the soft light
  let start = performance.now(), last = start, n = -1, shown = 0, slow = 0, seen = true, shot; api.time = S.poster ?? 0
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; last = performance.now(); n = -1 }).observe(box)
  if (still) { draw(api.time); r.domElement.style.touchAction = 'pan-y'; return api }
  const gl = r.getContext(), px = new Uint8Array(4), flush = () => { r.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) }; draw(api.time, 24)
  setShells(5); let step = 1, each = 4, clock = api.time, prev = start; const loop = (now) => { if (!on) return; requestAnimationFrame(loop); if (!seen || held || document.hidden) { prev = now; return } clock += Math.min(0.1, (now - prev) / 1000); prev = now; api.time = clock % T; turn += (tt - turn) * 0.12; tilt += (tl - tilt) * 0.12
    const k = Math.floor(clock / hold / step) * step; if (k !== n) { if (n >= 0 && ph.count) { api.info = { ...api.info, had: ph.count }; ph.develop(); shown++ } n = k; ph.reset(); shot = put((k * hold) % T) } const a = performance.now(); for (let i = 0; i < each && ph.count < 48; i++) ph.expose(cam, shot); flush(); const ms = performance.now() - a
    slow = slow * 0.9 + ms * 0.1; if (shown > 6) { if (slow > 15) { if (each > 2) each--; else if (step < 2) { step = 2; setShells(4) } else if (scale > 1) { scale = Math.max(1, scale * 0.8); size(); draw(api.time, 12); n = -1 } else if (scale > 0.6) { scale *= 0.8; size(); draw(api.time, 12); n = -1 } slow = 9; shown = 0 } else if (slow < 7 && each < 8) { each++; slow = 9; shown = 0 } } api.info = { ...api.info, step, each, scale, ms: slow } }
  requestAnimationFrame(loop)
  if (drag) { let x = null, y; const c = r.domElement; c.style.touchAction = 'pan-y'; c.style.cursor = 'grab'; c.onpointerdown = (v) => { x = v.clientX; y = v.clientY; c.setPointerCapture(v.pointerId) }; c.onpointermove = (v) => { if (x === null) return; tt = Math.max(-0.9, Math.min(0.9, tt + (v.clientX - x) * 0.005)); tl = Math.max(-0.35, Math.min(0.5, tl + (v.clientY - y) * 0.003)); x = v.clientX; y = v.clientY }; c.onpointerup = c.onpointercancel = () => { x = null } }
  return api }

/* ---- time ---- */
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
/** 0 to 1 between two times, eased */
export const ease = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x) }
/** Values at times: keys(t, [[0, 0], [1, 5], [2, 0]]) */
export const keys = (t, K) => { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return !b || t <= a[0] ? a[1] : a[1] + (b[1] - a[1]) * ease(t, a[0], b[0]) }
