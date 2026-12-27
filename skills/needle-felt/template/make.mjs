// node make.mjs --still 1,2.5   full-size pictures at those seconds: stills/1.jpg ...
// node make.mjs --sheet         sheet.jpg, two small pictures per second (look at this before the video)
// node make.mjs                 the loop, out.mp4, and its first frame, poster.jpg
// options: --size 1280x960  --samples 64  --times 2 (repeat the loop)
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import fs from 'node:fs'
import http from 'node:http'
import puppeteer from 'puppeteer-core'

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1] ?? true }, sheet = process.argv.includes('--sheet'), still = arg('still', null), FPS = 24
const [W, H] = sheet ? [480, 360] : arg('size', '1280x960').split('x').map(Number), samples = +arg('samples', sheet ? 16 : 64), times = +arg('times', 1)
const type = { html: 'text/html', js: 'text/javascript', jpg: 'image/jpeg', png: 'image/png' }; let sink
const server = http.createServer(async (q, s) => { const u = decodeURIComponent(q.url.split('?')[0])
  if (u === '/frame') { const p = []; for await (const c of q) p.push(c); await sink(Buffer.concat(p)); return s.end() }
  const file = u === '/' ? 'index.html' : u.startsWith('/three/') ? 'node_modules/three/build/' + u.slice(7) : u.slice(1)
  if (file.includes('..') || !fs.existsSync(file) || !fs.statSync(file).isFile()) return s.writeHead(404).end()
  let body = fs.readFileSync(file); if (u === '/') body = body.toString().replace(/https:\/\/[^"]+three\.module(\.min)?\.js/, '/three/three.module.js').replace('<head>', '').replace('<meta charset="utf-8">', '<meta charset="utf-8"><link rel="icon" href="data:,"><script>window.job = 1</script>')
  s.writeHead(200, { 'Content-Type': type[file.split('.').at(-1)] ?? 'application/octet-stream' }).end(body) }).listen(0, '127.0.0.1')
await once(server, 'listening')
const browser = await puppeteer.launch({ channel: 'chrome', protocolTimeout: 0, args: ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] }); let failed = 0
try {
  const page = await browser.newPage(); let stop; const broken = new Promise((_, no) => { stop = no }); broken.catch(() => {})
  page.on('pageerror', (e) => stop(new Error(e.stack ?? e.message))); page.on('console', (m) => { if (m.type() === 'error') { failed = 1; console.error(m.text().slice(0, 900)) } })
  await page.setViewport({ width: W, height: H }); await page.goto(`http://127.0.0.1:${server.address().port}/`); await Promise.race([page.waitForFunction('window.ready', { timeout: 120000 }), broken])
  const T = await page.evaluate(() => stage.seconds), shoot = (t) => Promise.race([broken, page.evaluate(async (t, n) => { stage.draw(t, n); const b = await new Promise((r) => stage.renderer.domElement.toBlob(r, 'image/jpeg', 0.96)); await fetch('/frame', { method: 'POST', body: b }) }, t, samples)]), jpg = ['-f', 'image2pipe', '-c:v', 'mjpeg']
  if (still) { fs.mkdirSync('stills', { recursive: true }); for (const t of still.split(',')) { sink = (b) => fs.writeFileSync(`stills/${t}.jpg`, b); await shoot(+t); console.log(`stills/${t}.jpg`) } }
  else { const list = Array.from({ length: Math.round(T * (sheet ? 2 : FPS)) }, (_, i) => i / (sheet ? 2 : FPS)), began = Date.now()
    const out = sheet ? ['-vf', `scale=320:-1,tile=5x${Math.ceil(list.length / 5)}:padding=4`, '-frames:v', '1', '-q:v', '3', 'sheet.jpg'] : ['-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', times > 1 ? 'one.mp4' : 'out.mp4']
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...jpg.slice(0, 2), '-framerate', FPS, ...jpg.slice(2), '-i', '-', ...out], { stdio: ['pipe', 'inherit', 'inherit'] }); let n = 0; sink = async (b) => { if (!n && !sheet) fs.writeFileSync('poster.jpg', b); n++; if (!ff.stdin.write(b)) await once(ff.stdin, 'drain') }
    for (const t of list) { await shoot(t); if (!sheet && n % 48 === 0) console.log(`${n} / ${list.length} frames, ${Math.round((Date.now() - began) / 1000)} s`) } ff.stdin.end(); const [code] = await once(ff, 'close'); if (code) throw new Error('ffmpeg failed')
    if (!sheet && times > 1) { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-stream_loop', times - 1, '-i', 'one.mp4', '-c', 'copy', '-movflags', '+faststart', 'out.mp4']); fs.unlinkSync('one.mp4') }
    console.log(sheet ? `sheet.jpg: ${n} pictures, two per second` : `out.mp4: ${T * times} s, ${W}x${H}`) }
} catch (e) { failed = 1; console.error(e.message) } finally { await browser.close(); server.close() }
if (failed) process.exit(1)
