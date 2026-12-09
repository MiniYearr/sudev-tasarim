---
name: sudevtasarim
description: >-
  Var olan bir sunumu (PPTX/PDF), web sitesini (HTML/CSS, React/Next/Vite), URL'yi ya da ekran görüntüsünü SÜDEV tasarım diline çevirir — milimetrik ızgara zemin, JetBrains Mono + IBM Plex Sans, turuncu (sun) + mavi (sea) palet, sert gölgeli neo-brutalist kartlar, el çizimi sticker'lar ve içerikten türetilmiş GSAP mikro animasyonları (HyperFrames uyumlu, dikişsiz döngü). Çıktı: animasyonlu HTML slayt destesi, dönüştürülmüş site kopyası, MP4, statik PPTX/PDF. Tetikleyiciler: "sudevtasarim", "SÜDEV tasarımına çevir", "SÜDEV diline çevir", "SÜDEV temasına geçir", "sunumu SÜDEV'leştir", "SÜDEV stili", "SÜDEV formatında sunum", "convert to SÜDEV design".
---

# sudevtasarim

Kaynağın **içeriğini birebir koruyarak** düzenini, bileşenlerini ve hareketini SÜDEV diline göre **yeniden kurar**. Görsel referans: UniChain sahnesi (sol sabit metin, sağda hikaye anlatan sert gölgeli panel, kenarlarda süzülen sticker'lar, köşede logolar).

## Kesin kurallar
1. **Metne hiç dokunma.** Kaynak metin harfi harfine aynı kalır (yazım, büyük/küçük harf, noktalama, dil). Yalnız satır kırılımı ve tek vurgu `<span class="ink-sun">` eklenebilir. Animasyondaki süs metni (rozet, sahte hash) `data-sudev-deco` ile işaretlenir, plan aşamasında gösterilir, asla yeni bir iddia taşımaz.
2. **Kaynağın dili** korunur.
3. **Kanonik token'lar** (`references/tokens.md`): palet dışı renk yok, `sun` asla metin rengi değil, fontlar yalnız JetBrains Mono + IBM Plex Sans, `.blueprint` ızgara her zaman, ana panel `.card.lift` (2px ink + 8px sert gölge) zorunlu.
4. **Hazır animasyon tarifi yok.** Her slayt/bölümün hareketi o içeriğin fiilinden türetilir (`references/motion.md`). Metin sabit kalır; hareket panelde, veride, sticker'larda olur. Her slaytta en az bir içerik mikro animasyonu bulunur.
5. **Dikişsiz döngü**: her slayt kendi içinde döner (t=T == t=0), ok tuşuyla geçilir. `prefers-reduced-motion` açıksa slayt R karesinde durur.
6. **Orijinale dokunma**: çıktı her zaman yeni klasörde (`<ad>-sudev/`).
7. **Logolar**: SÜDEV + projenin kendi logosu varsayılan; kaynaktaki kurum logoları korunur.
8. **Çevrimdışı**: font ve GSAP `assets/fonts` + `assets/vendor`'dan kopyalanır; çıktıda CDN bağlantısı olmaz.

## Akış: Denetle → Hareket planı (onay) → Üret → Doğrula

### 1. Denetle
- Kaynak türünü belirle ve oku: `references/inputs.md` (PPTX: `scripts/extract_pptx.py`, PDF, HTML, React, URL, ekran görüntüsü).
- `source_text.json` (birebir metin) ve görselleri çıkar.
- Kullanıcıya **envanter** göster: tür, birim sayısı, dil, oran, görseller, bulunan logolar, riskler. Proje logosu yoksa sor.
- Çıktı türünü netleştir (kullanıcı söylemediyse sor): sunumdan → HTML deste (varsayılan) + istenirse MP4 / statik PPTX / PDF; siteden → site kopyası. Oran: 16:9 varsayılan, 4:3 seçenek.

### 2. Hareket planı
- `references/motion.md` §1 yöntemiyle her slayt/bölüm için: tek fikir, şekil, fiil→nesne, vuruşlar (zamanlı), ödül, sticker, vurgu kelimesi, süs metni. Aynı hareketi iki kez kullanma.
- Planı tablo olarak (`motion.md` §7) göster ve **onay al**. Onaylanan planı çıktıya `ANIM-PLAN.md` olarak yaz.

### 3. Üret
- **Sunum**: `references/slides.md`. Kabuk `assets/deck-shell.html` → `index.html`; her slayt `assets/slide-template.html` sözleşmesiyle `slides/NN-slug.html`; `assets/sudev.css`, `assets/sudev-slide.js`, logo ve kullanılan sticker'ları kopyala. 1:1 slayt eşlemesi.
- **Site**: `references/web.md`. Kopya klasör, token enjeksiyonu (Tailwind teması + CSS değişkenleri), bölüm girişleri ScrollTrigger ile, hero'da döngü sahnesi, masaüstü öncelikli responsive.
- Bileşen seçimi ve yerleşim: `references/components.md`. Sticker: önce `assets/stickers/`, yoksa `assets/sticker-svg-recipe.md`.
- **Export**: `references/export.md` (MP4 → `scripts/export_mp4.mjs`; PPTX → `qa_shots --no-text` + `scripts/export_pptx.py`; PDF → `qa_shots --pdf`).

### 4. Doğrula
İlk kullanımda bağımlılıklar yoksa kendin kur (kullanıcıya iş bırakma): `<skill>/scripts/node_modules` yoksa `npm install --prefix <skill>/scripts`; PPTX gerekiyorsa ve `python -P -c "import pptx"` hata verirse `pip install python-pptx`. Tarayıcı indirilmez, sistem Chrome/Edge kullanılır.
`references/qa.md` listesindeki her komutu çalıştır; kareleri Read ile aç ve bak; P0/P1 sorunları düzelt. `REVIEW.md` yaz. Kullanıcıya kısa rapor: ne üretildi (yollar), QA sonuçları (geçen/kalan), bilerek bırakılan uyarılar, nasıl açılır (`index.html` çift tık; ←/→, F tam ekran).

## Dosyalar
| Yol | İçerik |
|---|---|
| `references/tokens.md` | palet, ölçülmüş kontrast tablosu, tipografi ölçeği, zemin/kenar/gölge/köşe |
| `references/components.md` | bileşen sözlüğü, kaynak öğe → SÜDEV eşlemesi, yerleşim, vurgu kelimesi kuralı |
| `references/motion.md` | içerik→hareket yöntemi, HyperFrames hareket zanaatı, SÜDEV kuralları, döngü, plan formatı |
| `references/slides.md` | deste yapısı, kabuk, slayt tipi → düzen |
| `references/web.md` | site kopyası, Tailwind/CSS enjeksiyonu, ScrollTrigger, responsive |
| `references/inputs.md` | kaynak okuma, `source_text.json` biçimi |
| `references/export.md` | MP4 / PPTX / PDF |
| `references/qa.md` | doğrulama komutları ve göz kontrolü |
| `assets/` | `sudev.css` (token + bileşen), `sudev-site.css` (yalnız site: hover, kırılımlar), `tailwind-sudev.css`, `tailwind-sudev.preset.cjs`, `deck-shell.html`, `slide-template.html`, `sudev-slide.js`, `fonts/` (yerel woff2), `vendor/` (GSAP 3.14.2 + ScrollTrigger), `logolar/`, `stickers/`, `sticker-svg-recipe.md` |
| `scripts/` | `extract_pptx.py`, `qa_tokens.py`, `qa_text_diff.py`, `qa_shots.mjs`, `qa_loop_seam.mjs`, `qa_deck.mjs`, `export_mp4.mjs`, `export_pptx.py`, `lib.mjs` (bir kez `cd scripts && npm install`; Python için `python -P`) |

Hareket zanaatı HeyGen HyperFrames dokümanlarından damıtıldı (Apache-2.0). Slaytlar HyperFrames kompozisyon sözleşmesine uyar; ayrıntı `motion.md` §4 ve `export.md`.
