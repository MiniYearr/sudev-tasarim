# Web sitesi dönüşümü

## Yazma yeri
- Kaynak klasör **kopyalanır**: `<proje>` → kardeş klasör `<proje>-sudev/` (`node_modules`, `.git`, `dist`, `.next`, `build` hariç). Bütün değişiklikler kopyada. Orijinale dokunma.
- Kopya varsa üzerine yazmadan önce kullanıcıya sor.

## Token enjeksiyonu
| Kaynak | Ne yapılır |
|---|---|
| Düz HTML/CSS | `assets/sudev.css` + `assets/sudev-site.css` → `css/`; `<head>` sırası: `fonts.css` → `sudev.css` → (dönüştürülmüş) kaynak CSS → `sudev-site.css`. Kaynak CSS'teki renk/font/gölge/köşe değerleri SÜDEV token'larına çevrilir. |
| Tailwind v4 | `tailwind-sudev.css` ana CSS'te `@import "tailwindcss";` altına; `sudev.css` bileşen sınıfları için. Bileşenlerde `bg-*`, `text-*`, `shadow-*`, `rounded-*` sınıfları SÜDEV adlarına (`bg-sun`, `text-ink`, `shadow-lift`, `rounded-card`) taşınır. |
| Tailwind v3 | `tailwind-sudev.preset.cjs` → `presets: [require(...)]`; sınıf eşleme aynı. |
| CSS Modules / styled-components / CSS-in-JS | CSS değişkenleri `:root`'ta (sudev.css), bileşen stillerinde `var(--sun)` vb. |
| UI kütüphanesi (MUI, Chakra, shadcn) | Tema nesnesine palet + font + radius + gölge eşlemesi; shadcn ise `globals.css` değişkenleri SÜDEV token'larına bağlanır. |

Fontlar: `assets/fonts/` → `fonts/` + `<link rel="stylesheet" href="fonts/fonts.css">` (yerel, latin-ext). Framework'te alternatif `next/font/google` (JetBrains_Mono, IBM_Plex_Sans, `subsets: ['latin','latin-ext']`).

## Yeniden kurgulama
- İçerik (metin, linkler, form alanları, işlev) korunur; düzen ve bileşenler SÜDEV'e göre yeniden kurulur (`components.md` eşleme tablosu).
- Bütün sayfa `.blueprint` zemin. Uzun okuma alanları `card`/`paper` blok içinde, satır uzunluğu ≤ 72ch.
- Ana bölüm panelleri `.card.lift`; küçük kartlar, butonlar `lift-sm`.
- Logolar: header'da proje logosu, footer'da SÜDEV + proje logosu.
- Sticker'lar hero ve bölüm kenarlarında, 2–4 adet, içerik kolonunun dışında.
- JS davranışı ve rotalar bozulmamalı; build alınabiliyorsa al (`npm run build`).

## Animasyon (GSAP + ScrollTrigger)
Düz HTML: `assets/vendor/gsap.min.js` + `ScrollTrigger.min.js` → `js/`, `</body>` önünde yükle (CDN yok).
React'te `gsap` + `@gsap/react` (`useGSAP`) paketleri, sürüm `3.14.2`.
- **Bölüm girişi**: her ana bölüm için içerikten türetilmiş BİR mikro hikaye (motion.md yöntemi), `scrollTrigger: { trigger: bölüm, start: "top 75%", once: true }`. Metin sabit; panel/veri öğeleri hareket eder.
- **Hero döngüsü**: slayt kurallarıyla dikişsiz döngü (T, R, reset); `repeat:-1` oynatıcıda; IntersectionObserver ile görünmüyorken `pause()`.
- Sticker süzülmesi yalnız hero'da ve hero timeline'ının parçası.
- Reduced-motion: `gsap.matchMedia()` ile ScrollTrigger kurma; her şey son karesinde. Hero R karesinde.

## Responsive (masaüstü öncelikli)
- Tasarım 1280–1440 için; kırılımlar `max-width: 1024px` ve `max-width: 640px`.
- ≤1024: iki sütun tek sütuna; hero paneli metnin altına; sticker'lar %70 boyut, en fazla 2.
- ≤640: sert gölge `lift` 8px → 5px; sticker'lar gizlenir (hero'da 1 tane kalabilir); ekran başlığı clamp ile küçülür; ızgara 32px.
- Gövde ≥16px, dokunma hedefleri ≥44px.

## Erişilebilirlik
- `:focus-visible` halkası (sea, 3px) sudev.css'te; kaynak `outline: none` varsa kaldır.
- Sticker ve süs SVG'leri `aria-hidden="true"`, logolar anlamlı `alt`.
- Kontrast kuralları `tokens.md`; özellikle sun zeminde ink metin, sun metin yok.
