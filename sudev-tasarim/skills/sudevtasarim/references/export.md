# Export: MP4, PPTX, PDF

## MP4 (HyperFrames)
Gereksinim: Node ≥ 22.19, FFmpeg PATH'te (`ffmpeg -version`). Eksikse kullanıcıya söyle (Windows: 64-bit FFmpeg build indirip PATH'e ekle). HyperFrames render tek proje = tek kök kompozisyon; bir desteyi tek seferde render etme (yalnız ilk sahneyi alır). Bu yüzden slayt slayt:

```bash
node scripts/export_mp4.mjs <deste-klasörü> [--slides 1,3] [--loops 1] [--quality delivery]
```
Script her slayt için `<deste>/.hf/<slug>/` geçici HyperFrames projesi kurar (slayt → `index.html`, `../assets/` → `assets/`), `npx hyperframes render --quality <q> -o <deste>/mp4/<slug>.mp4` çalıştırır. `--loops N` ile FFmpeg her MP4'ü N kez art arda ekler (TV için uzun döngü). Hepsi istenirse `mp4/deste.mp4` (slaytlar sırayla, her biri `--loops` kez) üretilir.

Elle: `cd <deste>/.hf/<slug> && npx hyperframes check --json && npx hyperframes render --quality looks -o out.mp4`.
Doğrula: dosya boş değil, `ffprobe` süresi = `data-duration` × loops, çözünürlük = data-width×data-height; ilk ve son kareyi çıkarıp Read ile bak.

## Statik PPTX
Animasyon taşınmaz. Her slaytın **R karesi** (her şey kurulu) görüntü olarak + metin düzenlenebilir katman:
```bash
node scripts/qa_shots.mjs <deste>/slides/*.html --at R --out <deste>/stills --no-text   # metinsiz arka plan
python -P scripts/export_pptx.py <deste>   # stills + source_text.json → <deste>/<ad>-sudev.pptx
```
`export_pptx.py`: slayt boyutu desteyle aynı oran; arka plan = metinsiz R karesi; metin blokları slayttaki konum/boyut/fontla (JetBrains Mono / IBM Plex Sans, renkler token) metin kutusu olarak; konuşmacı notları notlara. Fontlar sistemde yoksa PowerPoint yedek fonta düşer, kullanıcıya bildir.
Basit seçenek (düzenlenebilirlik istenmezse): `--flat` her slayt tek tam görüntü.

## PDF
`node scripts/qa_shots.mjs <deste>/slides/*.html --at R --pdf <deste>/<ad>-sudev.pdf` — her slaytın R karesi bir sayfa.
