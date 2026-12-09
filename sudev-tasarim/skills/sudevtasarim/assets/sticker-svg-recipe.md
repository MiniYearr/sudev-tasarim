# Eksik sticker'ı aynı stilde çizme tarifi

Kütüphane (`assets/stickers/`): `diploma-t.png`, `kep-t.png`, `kilit-t.png`, `parmakizi-t.png`, `buyutec-t.png`, `zincir-t.png`.
Önce bunlardan uyanı kullan. Uyan yoksa konuya uygun nesneyi **inline SVG** olarak çiz.

## Stil kuralları (PNG setinden ölçüldü)
- Tek, tanınır bir NESNE (soyut şekil, harf ya da ikon değil). Hafif eğik durur (±6–12°).
- Kontur: `#16181a`, kalın ve yuvarlak uçlu (200 birimlik viewBox'ta `stroke-width` 6–7).
- Dolgu yalnız paletten: kağıt/krem `#fdf0e6`, turuncu `#e97e2d`, mavi `#046096`, açık turuncu `#f9dcc6`, beyaz.
  Bir nesnede en fazla 3 dolgu rengi. Gradyan yok.
- Dışta kalın beyaz çerçeve, onun altında sağ-alta kaymış siyah sert gölge (aşağıdaki filtre).
- İç detay az: 1–3 çizgi (kıvrım, parlama, dikiş). Gölgelendirme yok.

## Filtre (kopyala)
```html
<svg class="sticker" viewBox="0 0 200 200" aria-hidden="true" style="left:940px; top:700px; width:170px">
  <defs>
    <filter id="sudev-sticker" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
      <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="kontur"/>
      <feOffset in="kontur" dx="5" dy="6" result="kayik"/>
      <feFlood flood-color="#16181a"/><feComposite in2="kayik" operator="in" result="golge"/>
      <feFlood flood-color="#ffffff"/><feComposite in2="kontur" operator="in" result="beyaz"/>
      <feMerge><feMergeNode in="golge"/><feMergeNode in="beyaz"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <g filter="url(#sudev-sticker)" stroke="#16181a" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">
    <!-- örnek: ampul -->
    <path d="M100 30c-30 0-50 22-50 48 0 18 10 30 20 40 6 6 8 12 8 20h44c0-8 2-14 8-20 10-10 20-22 20-40 0-26-20-48-50-48z" fill="#fdf0e6"/>
    <rect x="76" y="140" width="48" height="16" rx="5" fill="#e97e2d"/>
    <rect x="80" y="158" width="40" height="14" rx="5" fill="#046096"/>
    <path d="M82 70c4-12 14-18 24-18" fill="none" stroke-width="5"/>
  </g>
</svg>
```
- Aynı sayfada birden fazla SVG sticker varsa filtreyi bir kez tanımla, `id`'yi tekrar etme.
- `filter` performansı: 1920 sahnede 4–5 sticker'a kadar sorunsuz. Daha fazlası gerekiyorsa PNG'ye çevir:
  `node scripts/qa_shots.mjs --sticker <svg-dosyası> --out assets/stickers/<ad>-t.png` (şeffaf PNG).
- Yeni çizdiğin iyi bir sticker'ı plugin kütüphanesine eklemeyi kullanıcıya öner.
