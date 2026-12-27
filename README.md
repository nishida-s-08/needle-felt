# needle-felt

**Scenes that look like needle-felted wool, filmed in stop motion. All of it is three.js code.**

![Four looping scenes made of felt: a fox in the snow, a cat watching sushi go by, a bear asleep in a boat, and a blue whale on strings](media/four.webp)

[**Pick up the fox and turn it round in your browser**](https://nishida-s-08.github.io/needle-felt/)

This is a skill for Claude Code, and for other agents that read `SKILL.md`. Ask for a scene and the agent writes one file, looks at its own pictures until they hold up, and gives you a live scene for a web page, a looping mp4 or a still. You can also use the three small libraries by hand.

There are no model files, no texture images and no API keys. A scene is a list of eggs, sticks and colours, like this ear:

```js
limb([-0.31, 0.56, 0], [-0.43, 0.98, -0.03], 0.18, 0.04, '#c2571f', { blend: 0.1 })
```

![The head of the fox in four steps: separate solids, one smooth coloured shape, a coat of fibre, and stray hairs with glass eyes](media/steps.jpg)

## Install

```sh
npx skills add nishida-s-08/needle-felt
```

or, inside Claude Code:

```
/plugin marketplace add nishida-s-08/needle-felt
/plugin install needle-felt@needle-felt
```

or copy the folder yourself:

```sh
git clone https://github.com/nishida-s-08/needle-felt
cp -R needle-felt/skills/needle-felt ~/.claude/skills/
```

Then ask:

> Make a cosy looping 3D felt scene: a sleepy bear in a small boat on a pond at dusk, fishing.

The bear above is the answer to that sentence. The agent had this skill and nothing else, and took five minutes and four rounds of looking and fixing. Since then I have added the things it found missing to the skill.

You need Node 20 or later, Chrome, and ffmpeg for videos.

## Try it without an agent

```sh
cd needle-felt/skills/needle-felt
mkdir /tmp/fox && cp template/* /tmp/fox/ && cp examples/fox/* /tmp/fox/ && cd /tmp/fox
npm install
node make.mjs --still 3.6   # stills/3.6.jpg
node make.mjs               # out.mp4
python3 -m http.server      # or open the live scene at localhost:8000
```

The examples are `fox`, `sushi`, `whale` and `bear`. The template itself is a robin on a log, about 40 lines.

## How it works

- **Shape.** The solids are distance fields, blended into one and turned into a mesh in the browser. Colours follow the nearest solid, with a ragged edge, as dyed wool has.
- **Wool.** Eight thin shells of a fibre pattern stand on the mesh, and each exposure slides them a little, so the average shows no steps. A few thousand loose hairs go on top.
- **Stop motion.** The puppets take a new pose twelve times a second. While a pose is held, the page exposes the picture again and again with the light, the lens and the pixel grid moved a little, and shows the average. That part is [long-exposure](https://github.com/nishida-s-08/long-exposure).

## Good to know

- The live scene wants a real graphics chip. On slow machines it lowers its own resolution and moves on longer holds. For a page that many phones will open, use the mp4.
- An mp4 of 8 seconds takes about two and a half minutes on an M1 Pro at 1280x960.
- Felt cannot be thin or sharp. Animals, food, houses, clouds and simple logos work well. Hands, text in small letters and machines do not.

[日本語の説明](README.ja.md) · MIT licence

The hosted page counts visits with [GoatCounter](https://www.goatcounter.com/): page path, title, referring site and screen width, without cookies. Copies you host yourself are not counted.
