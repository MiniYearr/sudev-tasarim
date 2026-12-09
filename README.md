# SÜDEV Tasarım — Claude Code plugin'i

Var olan bir sunumu (PPTX/PDF), web sitesini (HTML, React/Next/Vite), URL'yi ya da ekran görüntüsünü **SÜDEV tasarım diline** çevirir:
milimetrik ızgara zemin, JetBrains Mono + IBM Plex Sans, turuncu/mavi palet, sert gölgeli kartlar, el çizimi sticker'lar ve
içerikten türetilen, kendi içinde dikişsiz dönen mikro animasyonlar (GSAP, HyperFrames uyumlu). Metin birebir korunur.

## Kurulum
Claude Code içinde iki komut:
```
/plugin marketplace add MiniYearr/sudev-tasarim
/plugin install sudev-tasarim@sudev
```
Güncellemeleri almak için: `/plugin marketplace update sudev`

### Ekip projesinde otomatik
Projenin `.claude/settings.json` dosyasına ekleyin; projeyi açan herkese Claude Code plugin'i kurmayı önerir:
```json
{
  "extraKnownMarketplaces": {
    "sudev": { "source": { "source": "github", "repo": "MiniYearr/sudev-tasarim" } }
  },
  "enabledPlugins": { "sudev-tasarim@sudev": true }
}
```

## Kullanım
```
Bu sunumu SÜDEV tasarımına çevir: C:/…/sunum.pptx
Şu siteyi SÜDEV diline çevir: ./web-sitem
```
Akış: kaynak denetimi → her slayt için hareket planı (onayınızla) → üretim → doğrulama.
Çıktı: `index.html` (çift tıkla aç; ←/→ geçiş, F tam ekran), istenirse MP4, statik PPTX ve PDF. İnternet olmadan çalışır.

Gereksinimler: Node.js 18+, Python 3.11+, Chrome ya da Edge. MP4 için FFmpeg.

## İçerik
- `sudev-tasarim/skills/sudevtasarim/SKILL.md` — skill
- `references/` — token'lar, bileşenler, hareket dili, sunum, site, export, QA
- `assets/` — CSS, deste kabuğu, slayt şablonu, yerel fontlar, GSAP, logo, sticker'lar
- `scripts/` — QA ve export araçları

## Lisanslar
Fontlar SIL OFL 1.1, GSAP Standard No-Charge License, hareket notları HeyGen HyperFrames'ten (Apache-2.0).
Ayrıntı: `sudev-tasarim/README.md`.
