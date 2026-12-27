// node page/build.mjs → site/（英日2ページ＋触れる3D）。文はここ
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'
process.chdir(path.join(import.meta.dirname, '..')); const B = 'https://nishida-s-08.github.io/needle-felt/', G = 'https://github.com/nishida-s-08/needle-felt', SK = fs.existsSync('skill') ? 'skill' : 'skills/needle-felt', OUT = process.env.OUT ?? 'site'
const T = {
  en: { title: 'Needle felt: woolly stop-motion scenes, made of code', desc: 'A fox in the snow, a cat at a sushi counter and a whale on strings. Each is a small three.js file that looks like felted wool. A free skill lets your coding agent make new ones.', sw: '日本語',
    h: 'This fox is made of code', p: 'It looks like needle-felted wool filmed in stop motion. There is no model file and no photo in it, only a list of eggs, sticks and colours.', live: 'Pick it up and turn it', load: 'Felting…', drag: 'Drag to turn. Playing live in your browser', no: 'This browser cannot show the live scene, so here is the film.',
    sushi: ['He has been watching the salmon', 'Eight seconds at the conveyor belt, on repeat.'], whale: ['A whale over the village', 'Hung on threads, like a mobile. The stars are balls of wool.'],
    how: 'How code turns to wool', steps: ['Start with a few simple solids.', 'Melt them into one and lay the colours on.', 'Cover it with layers of tangled fibre.', 'Add stray hairs, glass eyes and a stitched mouth.'], after: 'Then each picture is exposed many times, with the lamp and the lens nudged a little in between. The puppets move only twelve times a second, as they do when somebody moves them by hand, so there is time to do that while the film is running.',
    ask: 'Have your agent make one', askp: 'needle-felt is a skill for Claude Code and other agents that read SKILL.md. Install it, then ask for the scene you want. You get a page like this one, a looping video, or a still.', bear: ['Five minutes after that sentence', 'An agent got the skill and that one request. The nightcap, the lantern and the fish were its own ideas. It looked at its pictures and fixed them four times.'], say: 'Make a cosy looping 3D felt scene: a sleepy bear in a small boat on a pond at dusk, fishing.', copy: 'Copy', copied: 'Copied', code: 'The code is on GitHub', more: 'More things to open in a browser', free: 'Free, MIT licence.', alt: ['A felt fox sits in the snow beside a small red house. A snowflake lands on its nose.', 'A grey felt cat follows plates of felt sushi with its eyes.', 'A blue felt whale hangs on threads above a village at night.', 'A felt bear in a nightcap sleeps in a green boat, holding a fishing rod. An orange fish looks at him.'] },
  ja: { title: '羊毛フェルトのコマ撮りを、コードで作る', desc: '雪の中のきつね、回転ずしを見つめる猫、糸でつったくじら。どれも羊毛フェルトのように見える three.js の小さなファイルです。AIに新しい場面を作らせるスキルも無料で公開しています。', sw: 'English',
    h: '<span>このきつねは、</span><span>コードで</span><span>できています</span>', p: '羊毛フェルトのコマ撮りに見えますが、3Dモデルのファイルも写真も使っていません。卵形と棒と色を並べたコードだけです。', live: '手に取って回してみる', load: '羊毛を刺しています…', drag: 'ドラッグで回せます。お使いのブラウザの中で動いています', no: 'このブラウザでは3Dを表示できないため、動画でご覧ください。',
    sushi: ['ずっとサーモンを見ています', '回転ずしの8秒間。くり返し流れます。'], whale: ['村の上を、くじらが通る', 'モビールのように糸でつっています。星は羊毛の玉です。'],
    how: 'コードが羊毛になるまで', steps: ['まず、簡単な形をいくつか置きます。', 'なめらかにつないで、色をのせます。', 'からんだ繊維を何層も重ねます。', '飛び出した毛、ガラスの目、糸の口をつけます。'], after: '最後に、灯りとレンズを少しずつ動かしながら、1枚の絵を何度も撮って重ねます。人形は手で動かしたコマ撮りと同じように1秒に12回しか動かないので、その合間に重ねる時間がとれます。',
    ask: 'AIに作ってもらう', askp: 'needle-felt は、Claude Code など SKILL.md を読めるAI用のスキルです。入れてから、作りたい場面を頼んでください。このようなページ、くり返しの動画、静止画のどれにもできます。', bear: ['この一文から5分後', 'AIに渡したのは、このスキルと上の一文だけです。ナイトキャップもランタンも魚も、AIが考えました。できた絵を自分で見て、4回直しています。'], say: '夕暮れの池で、眠そうなくまが小さな舟から釣りをしている、くり返しの羊毛フェルトの3Dを作って。', copy: 'コピー', copied: 'コピーしました', code: 'コードは GitHub にあります', more: 'ブラウザで開けるほかの作品', free: '無料、MIT ライセンスです。', alt: ['雪の中に羊毛フェルトのきつねが座り、鼻に雪が1つ乗る。奥に赤い小さな家。', '灰色の猫が、回ってくるすしを目で追っている。', '夜の村の上に、糸でつられた青いくじらが浮かんでいる。', 'ナイトキャップをかぶったくまが、釣りざおを持って緑の舟で眠っている。オレンジ色の魚がのぞいている。'] } }
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;'), INSTALL = 'npx skills add nishida-s-08/needle-felt'
const page = (l) => { const t = T[l], ja = l === 'ja', up = ja ? '../' : './', self = B + (ja ? 'ja/' : ''), film = (n, i) => `<div class="film" data-scene="${n}"><video src="${up}media/${n}.mp4" poster="${up}media/${n}.jpg" muted loop playsinline ${i ? 'preload="none"' : 'autoplay'} aria-label="${esc(t.alt[i])}"></video></div>`, btn = `<button class="live" type="button">${t.live}</button><p class="note" role="status"></p>`
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.title}</title>
<meta name="description" content="${esc(t.desc)}"><meta name="theme-color" content="#d9b8a8">
<link rel="canonical" href="${self}"><link rel="alternate" hreflang="en" href="${B}"><link rel="alternate" hreflang="ja" href="${B}ja/">
<meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.desc)}"><meta property="og:image" content="${B}media/card.jpg"><meta property="og:url" content="${self}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M4 3l7 6h10l7-6v14c0 7-6 12-12 12S4 24 4 17z' fill='%23c2571f'/%3E%3Ccircle cx='11' cy='17' r='2'/%3E%3Ccircle cx='21' cy='17' r='2'/%3E%3C/svg%3E">
<link rel="stylesheet" href="${up}style.css"><script type="importmap">{ "imports": { "three": "${up}three.js" } }</script>
<script>/* visit count (GoatCounter, no cookies): page path, title, referring site and screen width only */if(location.hostname==="nishida-s-08.github.io"&&!navigator.webdriver&&self===top)navigator.sendBeacon("https://nsamurai.goatcounter.com/count?"+new URLSearchParams({p:location.pathname,t:document.title,r:document.referrer.split(/[?#]/)[0],s:screen.width,rnd:Math.random().toString(36).slice(2)}))</script></head>
<body data-load="${esc(t.load)}" data-drag="${esc(t.drag)}" data-no="${esc(t.no)}" data-copied="${esc(t.copied)}" data-up="${up}">
<header class="scene first">${film('fox', 0)}
<div class="words"><h1>${t.h}</h1><p>${t.p}</p>${btn}</div><a class="lang" href="${ja ? '../' : 'ja/'}" lang="${ja ? 'en' : 'ja'}">${t.sw}</a></header>
<main>
<section class="how"><h2>${t.how}</h2><ol>${t.steps.map((s, i) => `<li><img src="${up}media/step${i}.jpg" width="560" height="560" alt="" loading="lazy"><p>${s}</p></li>`).join('')}</ol><p class="after">${t.after}</p></section>
<section class="scene">${film('sushi', 1)}<div class="words"><h2>${t.sushi[0]}</h2><p>${t.sushi[1]}</p>${btn}</div></section>
<section class="ask"><h2>${t.ask}</h2><p>${t.askp}</p><div class="cmd"><code>${INSTALL}</code><button type="button" class="copy">${t.copy}</button></div><p><a href="${G}${ja ? '/blob/main/README.ja.md' : ''}">${t.code}</a></p><blockquote>${t.say}</blockquote></section>
<section class="scene dusk">${film('bear', 3)}<div class="words"><h2>${t.bear[0]}</h2><p>${t.bear[1]}</p>${btn}</div></section>
<section class="scene night">${film('whale', 2)}<div class="words"><h2>${t.whale[0]}</h2><p>${t.whale[1]}</p>${btn}</div></section>
</main>
<footer><p>${t.free} <a href="https://nishida-s-08.github.io/${ja ? 'ja/' : ''}">${t.more}</a></p></footer>
<script type="module" src="${up}page.js"></script>
</body>
</html>
` }
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT + '/ja', { recursive: true }); fs.cpSync('page/media', OUT + '/media', { recursive: true }); for (const f of ['page.js', 'style.css']) fs.copyFileSync('page/' + f, `${OUT}/${f}`)
for (const f of ['felt.js', 'stage.js', 'long-exposure.js']) fs.copyFileSync(`${SK}/template/${f}`, `${OUT}/${f}`); for (const n of ['fox', 'sushi', 'whale', 'bear']) fs.copyFileSync(`${SK}/examples/${n}/scene.js`, `${OUT}/${n}.js`)
execFileSync('node_modules/.bin/esbuild', ['node_modules/three/build/three.module.js', '--bundle', '--minify', '--format=esm', '--legal-comments=inline', '--log-level=warning', `--outfile=${OUT}/three.js`])
fs.writeFileSync(OUT + '/index.html', page('en')); fs.writeFileSync(OUT + '/ja/index.html', page('ja')); fs.writeFileSync(OUT + '/.nojekyll', ''); console.log(OUT)
