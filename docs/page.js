const D = document.body.dataset, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let now = null
const io = new IntersectionObserver((L) => { for (const e of L) { const v = e.target; if (calm || v.hidden || !e.isIntersecting) v.pause(); else v.play().catch(() => {}) } }, { rootMargin: '100px' })
for (const v of document.querySelectorAll('video')) { if (calm) { v.autoplay = false; v.pause(); v.controls = true } io.observe(v) }
const back = () => { if (!now) return; now.stage.stop(); now.set.remove(); now.video.hidden = false; now.btn.hidden = false; now.note.textContent = ''; if (!calm) now.video.play().catch(() => {}); now = null }
for (const btn of document.querySelectorAll('.live')) btn.onclick = async () => {
  const S = btn.closest('.scene'), film = S.querySelector('.film'), video = film.querySelector('video'), note = S.querySelector('.note'); btn.disabled = true; note.textContent = D.load; await new Promise((r) => setTimeout(r, 60))
  const set = document.createElement('div'); set.className = 'set'; let stage
  try { const [{ play }, scene] = await Promise.all([import('./stage.js'), import(`./${film.dataset.scene}.js`)]); back(); film.append(set); stage = play(set, scene.default, { still: calm }); set.firstChild.setAttribute('aria-hidden', 'true'); video.pause(); video.hidden = true; btn.hidden = true; note.textContent = D.drag; now = { stage, set, video, btn, note }; window.stage = stage }
  catch (e) { console.warn(e); set.remove(); note.textContent = D.no }
  btn.disabled = false }
for (const b of document.querySelectorAll('.copy')) b.onclick = async () => { try { await navigator.clipboard.writeText(b.previousElementSibling.textContent) } catch { getSelection().selectAllChildren(b.previousElementSibling); return } const s = b.textContent; b.textContent = D.copied; setTimeout(() => { b.textContent = s }, 1800) }
