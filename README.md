# Yeni yıl

Claude masaüstü uygulaması için bir yeni yıl teması (mod).

- Gece mavisi koyu renkler, altın başlıklar ve buz mavisi vurgu.
- Gökyüzünde piksel kuzey ışıkları: dikey ışınlardan oluşan, iki yana uzanan bir kurdele, 60 fps dalgalanır.
- Yavaşça yağan üç boy piksel kar, parıldayan altın yıldızlar ve altta ince bir kar şeridi.
- Sağ altta, kar tepesinde el sallayan ve göz kırpan piksel bir kardan adam.
- Mesaj balonunun üstünde ince piksel kar.
- Arka plana tıklayınca küçük bir piksel kar serpintisi.

Hareket azaltma açıkken her şey durur. Telefonda ve shader oynatamayan bilgisayarlarda gökyüzü hareketsiz çizimiyle görünür.
Tema yalnızca koyu modda boyar.

Bütün çizimler Aseprite'ta çizilmiş piksel çizimlerdir; kaynakları ve temaya nasıl aktarıldıkları `art/` klasöründe.

## Kurulum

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

## Lisans

MIT, `LICENSE` dosyasına bak. `hooks/make-colors.js` ve `hooks/make-colors.d.ts` Claude'un kendi mod araçlarından gelir ve bu lisansın kapsamında değildir.
