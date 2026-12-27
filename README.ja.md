# needle-felt

**羊毛フェルトのコマ撮りに見える場面を、three.js のコードだけで作ります。**

![羊毛フェルトの4つの場面。雪の中のきつね、すしを目で追う猫、舟で眠るくま、糸でつられた青いくじら](media/four.webp)

[**ブラウザできつねを手に取って回してみる**](https://nishida-s-08.github.io/needle-felt/ja/)

Claude Code など、`SKILL.md` を読めるAI用のスキルです。作りたい場面を頼むと、AIがコードを1ファイル書き、自分で絵を見ながら直し、Webページに置ける3D、くり返しの mp4、静止画のどれかにします。AIを使わず、部品だけを自分のコードで使うこともできます。

3Dモデルのファイル、画像、APIキーは使いません。場面は、卵形と棒と色を並べたものです。たとえば、耳は次の1行です。

```js
limb([-0.31, 0.56, 0], [-0.43, 0.98, -0.03], 0.18, 0.04, '#c2571f', { blend: 0.1 })
```

![きつねの頭ができるまでの4段階。ばらばらの形、なめらかにつないで色をのせた形、繊維で覆った形、飛び出した毛とガラスの目がついた完成形](media/steps.jpg)

## 入れ方

```sh
npx skills add nishida-s-08/needle-felt
```

Claude Code の中で入れる場合：

```
/plugin marketplace add nishida-s-08/needle-felt
/plugin install needle-felt@needle-felt
```

フォルダを自分で写す場合：

```sh
git clone https://github.com/nishida-s-08/needle-felt
cp -R needle-felt/skills/needle-felt ~/.claude/skills/
```

入れたら、次のように頼みます。

> 夕暮れの池で、眠そうなくまが小さな舟から釣りをしている、くり返しの羊毛フェルトの3Dを作って。

上の絵のくまは、この頼み方（実際は英語）でできた物です。AIに渡したのはこのスキルだけで、かかった時間は5分、絵を見て直した回数は4回でした。そのときAIが見つけた説明の抜けは、今のスキルに足してあります。

Node 20 以降と Chrome が必要です。動画にする場合は ffmpeg も使います。

## AIなしで試す

```sh
cd needle-felt/skills/needle-felt
mkdir /tmp/fox && cp template/* /tmp/fox/ && cp examples/fox/* /tmp/fox/ && cd /tmp/fox
npm install
node make.mjs --still 3.6   # stills/3.6.jpg
node make.mjs               # out.mp4
python3 -m http.server      # localhost:8000 で動く3Dを見る
```

見本は `fox`・`sushi`・`whale`・`bear` の4つです。ひな形は丸太にとまったこまどりで、約40行あります。

## しくみ

- **形**：いくつかの立体をなめらかにつなぎ、ブラウザの中で1つの形にします。色は一番近い立体の色になり、境目は染めた羊毛のように少し乱れます。
- **羊毛**：表面に繊維の模様を8層重ね、1回撮るごとに層の高さを少しずらします。平均すると段差が見えなくなります。その上に、飛び出した毛を数千本足します。
- **コマ撮り**：人形は1秒に12回だけ姿勢を変えます。姿勢が止まっている間に、灯りとレンズを少しずつ動かして何度も撮り、平均した絵を見せます。この部分は [long-exposure](https://github.com/nishida-s-08/long-exposure) です。

## 知っておくこと

- 動く3Dには、ある程度の性能のGPUが必要です。遅い機械では自動で解像度を下げ、姿勢を変える回数も減らします。スマホで多くの人が開くページには mp4 を使ってください。
- 8秒の mp4 は、M1 Pro・1280x960 で約2分半かかります。
- 細い物や尖った物は苦手です。動物、食べ物、家、雲、簡単なロゴが向いています。手や小さな文字、機械は向いていません。

[English](README.md) ・ MIT ライセンス

公開しているページでは、訪問数を [GoatCounter](https://www.goatcounter.com/) で数えています。送るのはページの場所と題名、どのサイトから来たか、画面の幅だけで、Cookie は使いません。ご自分で置いたページは数えません。
