/* long-exposure: draw a three.js scene many times, move the light, the lens, the pixel grid (and time) a little each time, keep the average.
   MIT licence. https://github.com/nishida-s-08/long-exposure */
import {
  AddEquation, Color, CustomBlending, DirectionalLight, FloatType, HalfFloatType, LinearMipmapLinearFilter, Matrix4, Mesh, NoToneMapping, OneFactor,
  OrthographicCamera, PCFShadowMap, PlaneGeometry, Quaternion, Scene, ShaderChunk, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget,
} from 'three'

const halton = (i, b) => { let f = 1, r = 0; for (i++; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b) } return r }
const disc = (u, v) => { const r = Math.sqrt(u), a = v * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)] }
const VERT = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const quadMat = (fragmentShader, uniforms, more = {}) => new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...more })

/* The light from an environment map casts no shadows. Here the sky is sampled one direction at a time, with real shadows. So while the sky light is on,
   the map gives only a little of its diffuse light, and its reflections are dimmed wherever that direction turned out to be blocked: over many exposures
   metal goes dark in its corners. The sky light is told apart by its shadow radius. Without it, everything stays plain three.js */
const TAG = 1.4142; let patched = false
function patchChunks(diffuse, reflection) { if (patched) return; patched = true
  const swap = (chunk, from, to) => { const s = ShaderChunk[chunk], n = s.replace(from, to); if (n === s) console.warn(`long-exposure: this version of three.js has a different ${chunk}, reflections will not be shadowed`); ShaderChunk[chunk] = n }
  swap('lights_fragment_begin', 'IncidentLight directLight;', 'IncidentLight directLight; float leSeen = 1., leDiffuse = 1., leShadow = 1.;')
  swap('lights_fragment_begin', /directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]+);/, (_, x) => `leShadow = ${x}; directLight.color *= leShadow;
    if (abs(directionalLightShadow.shadowRadius - ${TAG}) < 1e-3) { leDiffuse = ${diffuse.toFixed(3)}; float a = max(dot(reflect(-geometryViewDir, geometryNormal), directLight.direction), 0.); leSeen = dot(geometryNormal, directLight.direction) > 0. ? 1. - ${reflection.toFixed(3)} * min(1., 7. * a * a) * (1. - leShadow) : 1.; }`)
  ShaderChunk.lights_fragment_maps += `
#if defined( RE_IndirectDiffuse )
  iblIrradiance *= leDiffuse;
#endif
#if defined( RE_IndirectSpecular )
  radiance *= leSeen;
  #ifdef USE_CLEARCOAT
    clearcoatRadiance *= leSeen;
  #endif
#endif
` }

export class LongExposure {
  constructor(renderer, scene, o = {}) {
    this.r = renderer; this.scene = scene
    this.o = o = { center: [0, 0, 0], radius: 10, shadowSize: 2048, exposure: 1, bloom: 0.05, vignette: 0.3, grain: 0.012, saturation: 1.1, contrast: 1.28, environmentDiffuse: 0.12, reflectionShadow: 1, ...o,
      sun: { from: [-6, 12, 12], color: '#ffe9cf', power: 3, size: 0.09, ...o.sun }, sky: { top: '#cfe0f2', side: '#f1e6d6', ground: '#8f7a62', power: 2.6, low: -0.35, ...o.sky } }
    patchChunks(o.environmentDiffuse, o.reflectionShadow)
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.toneMapping = NoToneMapping
    const light = (size, bias) => { const l = new DirectionalLight(); l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.bias = bias; l.shadow.normalBias = 0.002 * o.radius; l.shadow.radius = 1.5
      Object.assign(l.shadow.camera, { left: -o.radius, right: o.radius, top: o.radius, bottom: -o.radius, near: 0.1, far: o.radius * 4 }); scene.add(l, l.target); return l }
    this.sun = light(o.shadowSize, -0.0004); this.sky = light(o.shadowSize / 2, -0.0008); this.sky.shadow.radius = TAG; this.C = new Vector3(...o.center); this.aim(o.sun.from)
    this.top = new Color(o.sky.top); this.side = new Color(o.sky.side); this.ground = new Color(o.sky.ground)
    this.one = new WebGLRenderTarget(1, 1, { type: HalfFloatType }); this.sum = new WebGLRenderTarget(1, 1, { type: FloatType, depthBuffer: false })
    this.glow = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter })
    this.quad = new Mesh(new PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs = new Scene(); this.qs.add(this.quad); this.qc = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.mAdd = quadMat('varying vec2 u; uniform sampler2D t; void main() { gl_FragColor = vec4(clamp(texture2D(t, u).rgb, 0., 12.), 1.); }', { t: { value: this.one.texture } }, { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor })
    this.mCopy = quadMat('varying vec2 u; uniform sampler2D t; uniform float k; void main() { gl_FragColor = vec4(texture2D(t, u).rgb * k, 1.); }', { t: { value: this.sum.texture }, k: { value: 1 } })
    this.mDev = quadMat(`varying vec2 u; uniform sampler2D t, b; uniform float k, e, a; uniform vec4 p; uniform float c0;
      // AgX (Troy Sobotka), polynomial by Benjamin Wrensch
      vec3 curve(vec3 x) { vec3 x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232; }
      vec3 agx(vec3 c) { c = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104) * c; c = curve((clamp(log2(max(c, 1e-10)), -12.47393, 4.026069) + 12.47393) / 16.5);
        c = pow(max(c, 0.), vec3(c0)); float l = dot(c, vec3(.2126, .7152, .0722)); c = l + (c - l) * p.w * 1.12; return mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116) * c; }
      void main() { vec3 c = texture2D(t, u).rgb * k, g = (textureLod(b, u, 2.).rgb + textureLod(b, u, 4.).rgb + textureLod(b, u, 5.5).rgb) / 3.; c = mix(c, g, p.x) * e; c *= 1. - p.y * smoothstep(.15, .75, length((u - .5) * vec2(a, 1.)));
        float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); gl_FragColor = vec4(clamp(agx(c) + (n - .5) * p.z, 0., 1.), 1.); }`,
    { t: { value: this.sum.texture }, b: { value: this.glow.texture }, k: { value: 1 }, e: { value: 1 }, a: { value: 1 }, p: { value: new Vector4() }, c0: { value: 1 } })
    this.v = { eye: new Vector3(), X: new Vector3(), Y: new Vector3(), Z: new Vector3(), D: new Vector3(), q: new Quaternion(), seen: new Matrix4(), size: new Vector2() }; this.count = 0
  }
  /* Where the sun stands, seen from the centre. Call reset() after changing it */
  aim(from) { this.S = new Vector3(...from).normalize(); this.sx = new Vector3(0, 1, 0).cross(this.S); if (this.sx.lengthSq() < 1e-6) this.sx.set(1, 0, 0); this.sx.normalize(); this.sy = this.S.clone().cross(this.sx) }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.qs, this.qc) }
  /* Start a new picture */
  reset() { const s = this.r.getDrawingBufferSize(this.v.size); if (this.one.width !== s.x || this.one.height !== s.y) { this.one.setSize(s.x, s.y); this.sum.setSize(s.x, s.y); this.glow.setSize(Math.max(1, s.x >> 1), Math.max(1, s.y >> 1)) }
    this.count = 0; this.r.setRenderTarget(this.sum); this.r.setClearColor(0, 0); this.r.clear(); this.r.setRenderTarget(null) }
  /* Add one exposure. i picks the place in the pattern, so the same i always gives the same light, lens and pixel offset */
  expose(camera, { focus, aperture = 0, sun = this.o.sun.power, sky = this.o.sky.power, frustum } = {}, i = this.count) {
    const { r, o, v, C, S } = this, W = this.one.width, H = this.one.height, R = o.radius * 2
    camera.clearViewOffset(); camera.updateMatrixWorld(); v.eye.copy(camera.position); v.q.copy(camera.quaternion); camera.matrixWorld.extractBasis(v.X, v.Y, v.Z); const f = focus ?? v.eye.distanceTo(C)
    const [ax, ay] = disc(halton(i, 5), halton(i, 7)); this.sun.color.set(o.sun.color); this.sun.intensity = sun
    v.D.copy(S).addScaledVector(this.sx, ax * o.sun.size).addScaledVector(this.sy, ay * o.sun.size).normalize(); this.sun.target.position.copy(C); this.sun.position.copy(C).addScaledVector(v.D, R)
    const y = o.sky.low + (1 - o.sky.low) * halton(i, 2), a = halton(i, 3) * Math.PI * 2, k = Math.sqrt(1 - y * y); v.D.set(Math.cos(a) * k, y, Math.sin(a) * k); this.sky.target.position.copy(C); this.sky.position.copy(C).addScaledVector(v.D, R)
    this.sky.color.copy(y < 0 ? this.ground : this.side); if (y > 0) this.sky.color.lerp(this.top, Math.min(1, y * 1.4)); this.sky.intensity = sky
    const [lx, ly] = disc((halton(i, 11) + 0.5) % 1, halton(i, 13)); camera.position.addScaledVector(v.X, lx * aperture).addScaledVector(v.Y, ly * aperture)
    const px = aperture * H / (2 * Math.tan(camera.fov * Math.PI / 360) * f) // slide the picture so that the plane in focus stays put
    camera.setViewOffset(W, H, (i * 0.7548776662) % 1 - 0.5 - lx * px, (i * 0.5698402910) % 1 - 0.5 + ly * px, W, H); camera.updateMatrixWorld()
    r.setRenderTarget(this.one); r.setClearColor(0, 1); r.render(this.scene, camera); const c = r.autoClear; r.autoClear = false; this.pass(this.mAdd, this.sum); r.autoClear = c
    camera.position.copy(v.eye); camera.quaternion.copy(v.q); camera.clearViewOffset(); camera.updateMatrixWorld(); this.count++
  }
  /* Average, glow, tone and grain, to the screen or to a render target */
  develop(target = null) { const { o } = this, u = this.mDev.uniforms; this.mCopy.uniforms.k.value = u.k.value = 1 / Math.max(1, this.count); this.pass(this.mCopy, this.glow)
    u.e.value = o.exposure; u.a.value = this.one.width / this.one.height; u.c0.value = o.contrast; u.p.value.set(o.bloom, o.vignette, o.grain, o.saturation); this.pass(this.mDev, target); this.r.setRenderTarget(null) }
  /* Live use, once per animation frame: starts over when the camera moved or changed is true, and keeps adding light until max.
     Returns the number of exposures in the picture */
  live(camera, { changed = false, perFrame = 4, max = 256, ...shot } = {}) {
    camera.updateMatrixWorld(); const s = this.r.getDrawingBufferSize(this.v.size)
    if (changed || this.one.width !== s.x || this.one.height !== s.y || !this.v.seen.equals(camera.matrixWorld)) { this.v.seen.copy(camera.matrixWorld); this.reset() }
    if (this.count >= max) return this.count
    for (let i = 0; i < perFrame && this.count < max; i++) this.expose(camera, shot); this.develop(); return this.count
  }
  /* One finished frame of a video. pose(t) moves the scene and the camera to time t, and may return { focus, aperture, sun, sky }.
     shutter is how long the shutter stays open, in seconds: things that move get motion blur */
  frame(camera, pose, t = 0, { shutter = 0, samples = 48 } = {}) { this.reset(); for (let i = 0; i < samples; i++) this.expose(camera, pose(t + ((i * 0.6180339887) % 1 - 0.5) * shutter) ?? {}, i); this.develop() }
  dispose() { for (const x of [this.one, this.sum, this.glow, this.mAdd, this.mCopy, this.mDev, this.quad.geometry]) x.dispose(); for (const l of [this.sun, this.sky]) { this.scene.remove(l, l.target); l.dispose() } }
}
