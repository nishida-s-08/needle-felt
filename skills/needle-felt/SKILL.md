---
name: needle-felt
description: Make 3D scenes that look like needle-felted wool, filmed in stop motion. Animals, food, houses, landscapes, mascots and logos, built as code with three.js, no models or textures needed. Gives a live scene for a web page, a looping mp4 or stills. Use when asked for something felt, woolly, fuzzy, plush, handmade, cosy or stop-motion in 3D, or for a cute 3D hero, loading loop, card or character. Not for knitted or woven cloth, realistic people, or editing photos.
---

# Needle felt: wool puppets on a small set

You describe solids; `felt.js` melts them together, covers them with matted fibre and loose hairs. `stage.js` lights the set and plays it as stop motion: a pose holds for a twelfth of a second, and while it holds the picture is exposed many times with the light and lens moved a little (`long-exposure.js`). That is what makes it look photographed. Do not add lights, textures or models.
Talk to the user in the user's language.

## Start
1. Check `node -v` (20 or later), `ffmpeg -version` and that Google Chrome is installed. If one is missing, name it and stop.
2. Make a folder `felt-<subject>/`, copy everything in `template/` into it and run `npm install` there. Never edit `template/` itself. You write only `scene.js`; leave the other files alone.
3. Read `template/scene.js` (a robin, the smallest complete scene), then the example nearest to your subject: `examples/fox/` (a sitting animal, a house, trees, snow, smoke), `examples/sushi/` (food, plates, a character behind a counter, real wood beside wool), `examples/whale/` (night, a village, things hung on threads, stitched lines), `examples/bear/` (dusk, water, a boat, sleeping and waking).
4. Decide in one sentence who is there, what they do, and how it ends where it began. One main character, one small action with a reason (hears something, wants something), and a quiet moment before and after. If the user gave only a subject, choose the rest yourself.

## Parts
Build at this size: a sitting animal is about 2 units tall. +x right, +y up, +z toward the camera.
```js
felt([ parts ], { detail: 80, loose: 900, lump: 0.03, fuzz: 0.03, scale: 1.15, hair: 0.075, seed: 1, shadow: true })   // returns a THREE.Group
egg(centre, [rx, ry, rz], colour, { turn: [x, y, z], blend })     ball(centre, r, colour)
limb(from, to, radius1, radius2, colour, { blend })               block(centre, [w, h, d], cornerRadius, colour, { turn, blend })
patch(centre, r | [rx, ry, rz], colour, { turn, soft })           // colour only: wool of another colour where this egg overlaps the surface
dent(centre, r | [rx, ry, rz], { blend })                         // takes wool away
carve(anyPart, blend)                                             // takes wool away in the shape of a block, limb or egg
both(partA, partB)                                                // only where the two overlap
bead(centre, radius, colour)   thread([points], colour, radius)   // glass eyes; whiskers, mouths, stitches. Not wool
```
- `blend` is how far a part melts into the ones before it. 0.12 is the default, 0.06 to 0.1 for paws and ears, 0.15 to 0.4 for a neck, a tail or a hill, 0.02 for a thing that sits on another. **Small or thin parts vanish into a blob at the default: give them 0.03 or less.** A chain of thin limbs still bulges at the joints: use one flat egg, or `both`, instead.
- Hollow or pointed things: a boat is `both(egg, egg)` with the eggs side by side, then a big egg `carve`d off the top and a smaller hull carved out of the inside. A leaf is `both` of two flat eggs. A crescent moon is a ball with a ball carved out. See `examples/bear/`.
- `detail` is grid cells along the longest side. A head with markings 90 to 110, a body 70 to 90, background things 40 to 60, tiny balls 12. Colour edges need it too: a small mark on a large part gets steps, so make the part smaller or raise it. Time grows with the cube, stay under 130.
- `loose` is stray hairs per square unit: 900 near the camera, 200 to 500 behind it, under 50 for ground and backdrop.
- `soft` widens a patch's edge: 0.03 for fur markings, 0.5 to 0.9 for a sky.
- Make a thing once, then `.clone()` it, and turn and scale each copy. Building is slow, copies are nearly free.
- A part that moves is its own `felt` in its own `THREE.Group`, with the group's origin at the joint and the wool overlapping the neighbour by at least 0.1. The fuzz hides the seam.
- Wool stands about 0.03 above the shape. Put `thread` about 0.035 above it, or it sinks in. Sink a `bead` by a third to a half.
- Something that glows: `MeshBasicMaterial` with a colour above 1, `new THREE.Color(1.9, 1.05, 0.38)`, and `mesh.userData.noShadow = true`. The glow turns white as it gets brighter: `(1.7, 0.7, 0.14)` stays amber. Other materials: `MeshStandardMaterial`, roughness 0.3 or more. One thing that is not wool (a wooden counter, a string) makes the wool look more like wool.

## What makes it look handmade
- **Fat, simple shapes.** Felt cannot do sharp or thin. Head about as big as the body, short legs, no fingers, no necks. If a form needs ten parts, look for the three that say it.
- **Faces decide everything.** Small black eyes, low on the head and well apart (a head 1 wide: eyes 0.05 in radius, 0.4 apart), level with the top of the muzzle. Nose close to the eyes. Mouth: one short thread, or none. Turn the head before the body, a moment before anything else happens.
- **Changing faces**: make each state and switch `.visible` on held poses. Shut eyes are two short `thread` arcs, open eyes are beads; a blink is the arcs for two poses. Half-closed lids tend to look angry, avoid them.
- **A line between two moving things** (fishing line, lead): update both groups with `updateMatrixWorld(true)`, take `getWorldPosition` of an empty object at each end, then place, turn and scale one thin cylinder between them.
- **Dyed-wool colours**: `#c2571f`, `#3f6480`, `#51694c`, `#a8413a`, `#e9e1d2`, `#35221c`. Never pure white, black or full saturation. Four or five colours in all, the strongest only on the main character.
- **Everything is wool**: sky, ground, snow, smoke, water. A backdrop is a `block` about 3 to 5 units behind, at least 12 wide, with a soft `patch` for the horizon. Ground is a wide `block` with eggs melted into it for hills. Both run well past the picture.
- **Puppet movement**: hold, move fast, hold. Use `keys(t, [[0, 0], [1.6, 0], [2.1, -0.3], ...])`. Nothing glides, apart from things on threads or a belt. Do not animate everything at once.
- Sun low from the left or the right (`sun.from`), never from the camera. Keep the background plain behind the face.
- **Dusk and night** come from four fields, not from extra lights: `sun` (a warm or pale `color`, `power` 2.5 to 3.5), `sky: { power, top, side, ground }` (the soft light from above, from the horizon and from below), `wall` (the colour of the room that glass eyes reflect) and `bloom` (0.06, up to 0.12 when things glow). Copy them from `examples/whale/` or `examples/bear/`. Orange light greys blue wool, so dye it stronger there.
- Water: a flat wool sheet in two or three soft blues, lighter toward the horizon, with a few thin pale eggs lying on it as glints. Moons, stars and far clouds: `shadow: false`, or they print shadows on the sky.

## The scene file
`export default { seconds, background, center, radius, exposure, poster, sun, sky, build }`. `center` and `radius`: a ball around everything that casts or catches a visible shadow; keep it tight, big ones blur shadows. `poster`: the second shown when motion is off.
`build({ scene })` makes everything and returns `(t, now) => ({ eye, look, fov, focus, aperture, aspect })`. `t` steps 12 times a second, use it for the puppets. `now` runs smoothly, use it for the camera. **Everything must follow from `t` and `now` alone**: no `Math.random` (use `random(seed)` from `felt.js`), no counters, no clock. For a perfect loop use `Math.sin(t / T * 2 * Math.PI * n)` with whole `n`, and `keys` that end where they began.
`focus` is the point that stays sharp: the eyes. `aperture` about 1% of the camera distance. `fov` 24 to 30. `aspect` is the narrowest shape the framing was made for: on narrower screens the view widens by itself.

## Look, fix, look again (do not skip)
```
node make.mjs --still 1,3     # stills/1.jpg, stills/3.jpg, a few seconds
node make.mjs --sheet         # sheet.jpg, two small pictures per second
```
Open the pictures. Build in this order, looking after each step: main character alone, face close up (move `eye` near for one still), the set, the movement. Go on until all of this is true:
- Covered with a thumb, the outline alone still says what it is.
- The face has an expression at the size of a postage stamp.
- Nothing floats, sinks or shows a gap at a joint in any pose. Feet touch the ground.
- No blob where a detail should be (lower `blend`), no steps along a colour edge (raise `detail`).
- White wool is bright but still shows fibres; dark wool is not a hole. Otherwise change `exposure` (1.1 to 1.8).
- You can tell from the sheet alone what happens.
Expect four to six rounds.

## Hand over
- **Video**: `node make.mjs` writes `out.mp4` and `poster.jpg`, about 1 to 2 s per frame at 1280x960, so run it in the background. `--size 1080x1920` for a phone, `--times 3` to repeat the loop.
- **Web page**: the folder is already a page: `index.html`, `scene.js`, `felt.js`, `stage.js`, `long-exposure.js` on any static host. In another page: `import { play } from './stage.js'; import scene from './scene.js'; play(element, scene)`, with the import map from `index.html`. Give the element a size. It pauses off screen, can be turned by dragging, and lowers its own quality on slow machines. Try it with `npx serve` or `python3 -m http.server`.
- **For a landing page seen on many phones, use the video**, with `poster.jpg`, `autoplay muted loop playsinline`. The live scene needs a real graphics chip. Say so.
Report where the files are, how long the loop is, and what you would still improve.
