# Temanın piksel çizimleri

Bu klasördeki `.aseprite` dosyaları temadaki piksel çizimlerin kaynağıdır.

| Dosya | Ne | Boyut |
| --- | --- | --- |
| `kardan-adam.aseprite` | El sallayan kardan adam | 34×48, 8 katman, 4 kare |
| `kuzey-isiklari.aseprite` | Kuzey ışıkları kurdelesi | 241×63, 3 katman |
| `kar-ve-yildiz.aseprite` | Üç boy kar tanesi ve altın yıldız | 5×5, 4 katman |
| `balon-kari.aseprite` | Mesaj balonunun üstündeki kar | 48×9, 1 katman |

## Kardan adam

| Kare | Ne gösterir |
| --- | --- |
| 1 | Duruş (hareket azaltma açıkken görünen hâl) |
| 2 | El sallama 1, atkı ucu rüzgârda |
| 3 | El sallama 2 |
| 4 | Sağ göz kırpık |

Hareket eden katmanlar `sag-kol`, `atki-ucu` ve `goz`; diğerleri yalnızca 1. kareden okunur.
Hangi karenin ne zaman göründüğü `svg-yap.mjs` içindeki `frames` tablosunda.

Kardan adam sağ alt köşede, piksel bir kar tepesinin üstünde durur. Code sekmesinde mesaj kutusu pencerenin altını kapladığı için tepe onu kutunun üstüne çıkarır.
Pencere 16:10'dan darsa sahne sağdan kırpılır; kardan adam bu yüzden pencerenin oranına göre sola kayar. Yerleri `../hooks/register.tsx` içindeki `HILL_PLACES` listesindedir.

## Kuzey ışıkları

- `isik-1`, `isik-2`, `isik-3`: ışınlar, kümeler hâlinde.

Kurdele yan yana, boşluksuz duran dik ışınlardan oluşur. Işınlar çizilmeyen bir orta çizgiden yukarı yükselir, aynası da aşağı iner.

Bu çizim kurdelenin duran hâlidir. Hareket azaltma açıkken, telefonda ve ekran kartı shader oynatamadığında görünür.
Bilgisayarda kurdeleyi `../hooks/canli-gokyuzu.ts` 60 fps canlı oynatır. Aynı renkleri ve çizimi yapan kuralları kullanır, ama pikselleri yarı boydadır (kardan adamınkiyle aynı), böylece ince adımlarla akar.
Bütün kurdele dalgalanır: orta çizgi boyunca uzun bir dalga ve üstünde küçük bir kıpırtı ilerler. Işınlar yavaşça kayar, ışık da dalga tepesiyle birlikte akar.
Canlı kurdele pencerenin üst kenarından asılıdır; pencere büyüyüp küçülse de yukarıda kalır.

Renkleri değiştirirsen aynı renkleri `canli-gokyuzu.ts` içindeki `PALETTE` tablosuna da yaz. Çizimin yüksekliğini değiştirirsen oradaki `STILL_BOTTOM` değerini de 95 + yükseklik × 6,8 yap. Genişliğini değiştirirsen `FROM` değerini −(genişlik − 196) × 6,8 yap: sağdaki 196 sütun sahnede x 320'den başlar, shader dalgaları oradan ölçer.
Shader duran kurdeleyi resimde yeşil, mavi ve mor renklerinden tanıyıp yerine canlısını koyar. Bu yüzden kurdele bu renk ailesinde kalmalı ve duran çizime hareket eklenmemeli.

## Kar taneleri ve yıldız

Her katman bir şekildir: `kucuk` uzaktaki, `orta` ortadaki, `buyuk` en öndeki kar tanesi, `yildiz` gökyüzündeki altın yıldız.
Şekiller 5×5 tuvalin ortasına göre yerleşir.

## Balon karı

Balonun ortası balonla birlikte uzar, bu yüzden 12. ile 35. sütunlar arası her sütun aynıdır.
Topaklar ve damlalar yalnızca köşelerdedir (ilk ve son 12 sütun).

## Temaya aktarma

Aseprite'ta değiştirip kaydettikten sonra bu klasörde, değiştirdiğin dosyanın adıyla (burada `kuzey-isiklari`):

```powershell
& "C:\Program Files (x86)\Steam\steamapps\common\Aseprite\Aseprite.exe" -b --script-param in=kuzey-isiklari.aseprite --script-param out=kuzey-isiklari.json --script disa-aktar.lua
```

```powershell
node svg-yap.mjs kuzey-isiklari.json
```

İkinci komut `../hooks/` içindeki aynı adlı `.ts` dosyasını yeniden yazar; Claude bir sonraki oturumda yeni çizimi yükler.
