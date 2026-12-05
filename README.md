# Yeni yıl

<p align="center">
  <img src="docs/sahne.svg" width="100%" alt="Gece gökyüzünde dalgalanan piksel kuzey ışıkları, yağan piksel kar ve kar tepesinde el sallayan piksel kardan adam / Pixel northern lights waving in a night sky, falling pixel snow and a pixel snowman waving from a snowy hill">
</p>

<p align="center">
  <img src="docs/claude-code.webp" width="100%" alt="Tema Claude Code'un içinde: yazışmanın arkasında kuzey ışıkları, sağ altta kar tepesinde kardan adam / The theme inside Claude Code: northern lights behind the conversation, the snowman on a snowy hill in the bottom right">
  <br>
  <sub>Claude Code'da duruşu · How it looks in Claude Code</sub>
</p>

<p align="center"><a href="#türkçe">Türkçe</a> · <a href="#english">English</a></p>

## Türkçe

Claude masaüstü uygulaması için bir yeni yıl teması (mod). Yukarıdaki ilk resim temanın kendi arka planı, ikincisi Claude Code'un içinde nasıl durduğu.

- Gece mavisi koyu renkler, altın başlıklar ve buz mavisi vurgu.
- Gökyüzünde piksel kuzey ışıkları: dikey ışınlardan oluşan, iki yana uzanan bir kurdele, 60 fps dalgalanır.
- Yavaşça yağan üç boy piksel kar, parıldayan altın yıldızlar ve altta ince bir kar şeridi.
- Sağ altta, kar tepesinde el sallayan ve göz kırpan piksel bir kardan adam.
- Mesaj balonunun üstünde ince piksel kar.
- Arka plana tıklayınca küçük bir piksel kar serpintisi.

Hareket azaltma açıkken her şey durur. Telefonda ve shader oynatamayan bilgisayarlarda gökyüzü hareketsiz çizimiyle görünür.
Tema yalnızca koyu modda boyar.

Bütün çizimler Aseprite'ta çizilmiş piksel çizimlerdir; kaynakları ve temaya nasıl aktarıldıkları `art/` klasöründe.

### Kurulum

Claude Code'da, bir terminal oturumunun komut satırına:

```
/plugin install yeni-yil --marketplace AlperenKoroglu/yeni-yil-tema
```

Önce pazar yerini eklemek için `y`, sonra bir kapsam seçmen istenir (Enter ile ilki).

Bir kabuktan:

```
claude plugin install yeni-yil --marketplace AlperenKoroglu/yeni-yil-tema
```

Masaüstü uygulamasında, `/plugin` çalışmadığı yerde: mesaj kutusunun yanındaki + düğmesi, sonra Plugins, Add marketplace ile `AlperenKoroglu/yeni-yil-tema`, sonra Add plugin.

### Lisans

MIT, `LICENSE` dosyasına bak. `hooks/make-colors.js` ve `hooks/make-colors.d.ts` Claude'un kendi mod araçlarından gelir ve bu lisansın kapsamında değildir.

## English

A New Year theme (mod) for the Claude desktop app. The first picture above is the theme's own backdrop; the second shows how it looks inside Claude Code.

- Dark night-blue colours, gold headings and an ice-blue accent.
- Pixel northern lights in the sky: a ribbon of upright rays reaching up and down, waving at 60 fps.
- Pixel snow in three sizes falling slowly, twinkling gold stars and a thin strip of snow along the bottom.
- A pixel snowman on a snowy hill in the bottom right corner, waving and winking.
- A thin layer of pixel snow on top of your message bubbles.
- A small puff of pixel snow where you click the background.

Everything stops when Reduce Motion is on. On phones, and on computers that can't play the shader, the sky shows its still drawing.
The theme paints dark mode only.

All the art is pixel art drawn in Aseprite; the sources, and how they get into the theme, are in the `art/` folder (notes in Turkish).

### Install

In Claude Code, at the prompt of a terminal session:

```
/plugin install yeni-yil --marketplace AlperenKoroglu/yeni-yil-tema
```

Answer `y` to add the marketplace, then pick a scope (Enter takes the first).

From a shell:

```
claude plugin install yeni-yil --marketplace AlperenKoroglu/yeni-yil-tema
```

In the desktop app, where `/plugin` doesn't run: click + next to the prompt box, then Plugins, Add marketplace with `AlperenKoroglu/yeni-yil-tema`, then Add plugin.

### License

MIT, see `LICENSE`. `hooks/make-colors.js` and `hooks/make-colors.d.ts` come from Claude's own mod tooling and are not covered by this license.
