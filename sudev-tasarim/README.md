# sudev-tasarim (Claude Code plugin)

`sudevtasarim` skill'i: var olan sunumları (PPTX/PDF), web sitelerini (HTML, React/Next/Vite), URL'leri ve ekran görüntülerini
SÜDEV tasarım diline çevirir — milimetrik ızgara, JetBrains Mono + IBM Plex Sans, sun/sea paleti, sert gölgeli kartlar,
el çizimi sticker'lar ve içerikten türetilen, HyperFrames uyumlu, dikişsiz dönen GSAP mikro animasyonları.

## Kurulum
Claude Code içinde:
```
/plugin marketplace add MiniYearr/sudev-tasarim
/plugin install sudev-tasarim@sudev
```
Güncelleme: `/plugin marketplace update sudev`.
Gereksinimler: Node.js 18+, Python 3.11+ ve Chrome ya da Edge. QA araçlarının bağımlılıklarını (playwright-core, python-pptx) skill ilk kullanımda kendisi kurar.
MP4 export için ayrıca FFmpeg (`winget install --id Gyan.FFmpeg -e`).

## Kullanım
"Bu sunumu SÜDEV tasarımına çevir: C:/…/sunum.pptx" ya da `/sudevtasarim <yol>`.
Akış: denetim → hareket planı (onayınız) → üretim → doğrulama (token, metin birebirlik, döngü dikişi, deste, ekran görüntüleri, HyperFrames check).

## Lisanslar
Fontlar SIL OFL 1.1 (`assets/fonts/OFL-*.txt`), GSAP Standard No-Charge License (`assets/vendor/GSAP-LICENSE.txt`),
hareket zanaatı notları HeyGen HyperFrames'ten (Apache-2.0, `references/HYPERFRAMES-LICENSE.txt`).
