# SÜDEV token'ları (kanonik — değiştirme)

Kaynak: `UniChainAnimasyon/style.css`. Uygulama dosyası: `assets/sudev.css` (Tailwind için `assets/tailwind-sudev.css`, v3: `tailwind-sudev.preset.cjs`).

## Palet
| Token | Hex | Rol |
|---|---|---|
| `--paper` | #f7f7f5 | düz okuma zemini |
| `--grid-bg` | #f1f1ef | ızgara zemini (varsayılan sayfa/sahne) |
| `--card` | #fff | kart, panel |
| `--ink` | #16181a | metin, kenar, sert gölge |
| `--ink-2` | #494d52 | lead / açıklama metni |
| `--ink-3` | #6a6f76 | meta, ikincil etiket |
| `--rule` | #e4e6e8 | ayırıcı, boş ray, iskelet çizgi |
| `--sun` | #e97e2d | birincil vurgu DOLGUSU (aktif adım, yeni blok, buton) |
| `--sun-deep` | #8f3d0c | turuncu METİN, ikon konturu |
| `--flame` | #bf5316 | koyu turuncu dolgu/ikincil |
| `--sea` | #046096 | onay/doğrulama/sonuç (beyaz metinle) |
| `--night` | #0b2d47 | koyu mavi yüzey |
| `--blush` | #fdf0e6 | ikon kutusu, hap zemini |
| `--blush-2` | #f9dcc6 | halka, iç çerçeve, vurgu zemini |
| `--soot` | #17171d | sahne dışı letterbox |
| `.ink-sun` | #d2651a→#b04a12 | başlıkta tek vurgu kelimesi (gradyan metin) |

Palet dışı renk yok. İzinli istisnalar: `#fffdf8` (kağıt nesnesi), ink'in alfa türevleri (`rgb(22 24 26 / .07)` ızgara, `rgba(0,0,0,.12/.35)` kağıt gölgesi), `rgb(255 255 255 / .75)` (damga zemini), kaynaktan gelen fotoğraf/logo içerikleri.

## Kontrast (WCAG oranı, metin/zemin) — ölçüldü
| metin \ zemin | card | paper | grid-bg | blush | blush-2 | sun | sea | night |
|---|---|---|---|---|---|---|---|---|
| ink | 17.8 | 16.6 | 15.7 | 15.9 | 13.6 | **6.35** | 2.64 ✗ | 1.26 ✗ |
| ink-2 | 8.5 | 7.9 | 7.5 | 7.6 | 6.5 | 3.0 ✗ | ✗ | ✗ |
| ink-3 | 5.06 | 4.72 | **4.48 ✗küçük** | 4.53 | 3.88 ✗ | ✗ | ✗ | ✗ |
| sun | 2.80 ✗ | 2.61 ✗ | 2.48 ✗ | ✗ | ✗ | – | ✗ | 5.06 |
| sun-deep | 7.4 | 6.9 | 6.5 | 6.6 | 5.7 | ✗ | ✗ | ✗ |
| flame | 4.70 | 4.39 büyük | 4.16 büyük | 4.21 büyük | 3.6 büyük | ✗ | ✗ | 3.0 büyük |
| sea | 6.7 | 6.3 | 6.0 | 6.0 | 5.2 | ✗ | – | ✗ |
| .ink-sun | 3.7–5.5 büyük | 3.5–5.1 büyük | 3.3–4.8 büyük | | | | | |
| beyaz | – | – | – | – | – | 2.80 ✗ | **6.73** | 14.2 |

Kurallar (AA: küçük metin ≥4.5, büyük metin ≥3 — büyük = ≥24px normal ya da ≥19px kalın, 1920 sahnede ≥32px):
- `sun` **asla metin rengi değil** ve **sun üzerine beyaz metin yok** → sun zeminde `ink`.
- Turuncu metin gerekiyorsa `sun-deep`. Gradyan `.ink-sun` yalnız büyük başlıkta.
- `ink-3` küçük metinde yalnız `card`/`paper`/`blush` üstünde; ızgara zeminde ink-2 kullan.
- `sea` zeminde beyaz metin (6.73). `night` zeminde beyaz.

## Tipografi
- **JetBrains Mono** 400/500/700/800 — başlık, gövde, etiket, sayı. **IBM Plex Sans** 400/500/600 — lead ve uzun açıklama. `subset=latin-ext` zorunlu (Türkçe).
- Fontlar yerel: `assets/fonts/fonts.css` (@fontsource 5.2.8 woff2, latin + latin-ext, `font-display: block`, SIL OFL). Google Fonts'a bağlanma; çevrimdışı ortamda (stant, sınıf) da aynı görünür.
- Sunum ölçeği (1080 yükseklik): ekran başlığı 80–110px/800/-0.04em/1.04 · bölüm başlığı 32–56px/800/-0.02em · okunan gövde ≥28px (HyperFrames `text_below_floor` ≈ %2.6 → 28px) · lead 30–34px Plex · meta/etiket 20–24px (yalnız kısa etiketler, ≥20px).
- Site ölçeği: gövde 16–18px (≥16), lead 20–22px, h1 clamp(40px, 6vw, 88px).
- Büyük harf etiketler `letter-spacing: .08–.12em`, kalın.

## Zemin, kenar, gölge, köşe
- Izgara **her zaman**: `.blueprint` 40px, çizgi ink %7. Sitede uzun okuma alanlarında bile ızgara kalır; metni `card`/`paper` blok içine al.
- Kenar `2px solid ink` (damga gibi vurgu öğeleri 4–5px).
- Sert gölge: ana panel `8px 8px 0 ink` (**zorunlu**), küçük öğe `3px 3px 0 ink`. Bulanık gölge yalnız "kağıt nesnesi" illüstrasyonunda (belge, diploma, kart çizimi).
- Köşe: panel 10px, kutu 8px, veri kutusu 6px, rozet 4px, hap 999px, adım topu %50.
- Boşluk: 40px modül; sahne kenar boşluğu 96px yatay, 36–44px dikey (logolar).
