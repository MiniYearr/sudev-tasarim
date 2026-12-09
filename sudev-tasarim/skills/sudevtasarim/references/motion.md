# SÜDEV hareket dili — içerikten mikro animasyon üretme

Hazır animasyon kütüphanesi YOK. Her slayt/bölümün hareketi o içeriğin anlamından türetilir.
Hareket zanaatı HeyGen HyperFrames'in resmi dokümanlarından damıtıldı (Apache-2.0, github.com/heygen-com/hyperframes, `skills/hyperframes/references/motion.md`, `types/explainer.md`, `review.md`, commit 9ea2bce). SÜDEV'e özgü kurallar UniChain sahnesinden çıkarıldı.

## 1. Yöntem: içerik → fiil → hareket
Her slayt için sırayla:
1. **Tek fikir**: Slayt izleyiciye hangi tek şeyi anlatıyor? (Bir cümle.)
2. **Şekil**: Bilgi hangi şekilde? süreç/adımlar · önce→sonra · bir sayının oturması · birçoktan biri · birleşme/gruplanma · büyüyen ağ · yanlış→doğru · girdi→çıktı · karşılaştırma · zaman çizelgesi · tek ürün ekranı.
3. **Fiil**: Fikrin içindeki eylem ne? (onaylanır, doğrulanır, hesaplanır, bağlanır, aranır, korunur, büyür, seçilir, akar, birikir, eşleşir, iptal edilir, gönderilir…)
4. **Nesne**: Fiili kim/ne yapıyor? Ekrana bu fiili yapan nesneyi koy: belge, imza, mühür, blok, kilit, sayaç, arama çubuğu, harita pini, grafik çubuğu, mesaj balonu, kart, kablo, ölçek…
5. **Vuruşlar**: Fiili 2–5 vuruşa böl. Her vuruş bir görünür değişiklik. Son vuruş = **sonuç/ödül** (damga, yeşil→sea onay, sayının oturması). Ödülden önce 0.3–0.75 sn bekle.
6. **Bekleme hareketi**: Yalnız sticker katmanında hafif süzülme/sallanma.
7. **Reset**: Sahne t=0 durumuna geri döner, t=T == t=0.

UniChain örneği (YÖNTEM örneği, kopyalanacak tarif değil): fikir "diploma çok imzayla zincire yazılır, herkes doğrular" → şekil: süreç → fiiller: imzalanır, hesaplanır, zincire eklenir, doğrulanır → nesneler: imza çizgisi, hash satırları, blok, damga → ödül: GEÇERLİ damgası iner.
Başka içerik başka nesne ister: "veri seti 12 kaynaktan birleşir" → 12 küçük kart akar, kümelenir, tek tabloya oturur, satır sayacı 48.210'a sayar. "Model doğruluğu %71'den %94'e çıktı" → çubuk büyür, sayı sayar, eski değer üstü çizilir. Aynı desteye iki kez aynı hareketi koyma.

## 2. Hareket zanaatı (HyperFrames ölçümlerinden)
- **Gel yavaş, git temiz**: varış uzun kuyruklu ease-out (`expo.out`, `power4.out`); çıkış tek düzgün hareket ve girişten **%40–50 kısa**.
- **Rolüne göre ease**: varış `expo.out`/`power4.out` · kamera/renk akışı `power2.inOut` · içinden geçme ya da çıkış `power3.in` · darbe (damga, mühür, çekiç) `power4.in` sonra kısa titreşim · pop (onay, rozet, nokta) `back.out(1.4–2.5)` · dijital/sayaç/daktilo `steps(n)` · dönüş ve ilerleme `none` (lineer) · bekleme `sine.inOut`.
- Her şeye aynı `power2.out 0.5s` vermek "üretilmiş" görünür. Rolleri karıştır.
- **Yay**: pozisyon/boyut zıplayabilir; **opaklık ve renk asla**. Premium his: `back.out(1.4)`; oyunbaz: `back.out(2+)`, `elastic.out(1,0.5)`.
- **Süreler**: mikro (rozet, tik) 0.15–0.3 sn · normal hareket 0.3–0.6 sn · ödül vuruşu 0.25–0.5 sn.
- **Örtüşme**: sonraki öğe öncekinin %30–50'si bitince başlar; tamamen sıralı robotik, hepsi birden ucuz görünür.
- **Stagger**: harfler 1 kare, kelimeler 60–120 ms, liste öğeleri 40–80 ms.
- **Ritim**: hızları karşıtla; ödülden önce dur. Bir slaytta 3 sn'den uzun "ölü" an olmasın (`dead_stretch`).
- Transform ve opaklık canlandır; `top/left/width/height` canlandırma. Maske/kesme için `clip-path` (UniChain'deki hash açılışı gibi).

## 3. SÜDEV kesin kuralları
- **Metin sabittir.** Başlık, lead, olgu metinleri t=0'dan itibaren yerinde ve kıpırdamaz. Hareket illüstrasyon panelinde, veri öğelerinde ve sticker'larda yaşar. (HyperFrames: "landed title is dead still".)
- **Nefes alan/süzülen döngü yalnız sticker'larda.** Başlıkta, kartta, butonda, logoda nabız, süzülme, sürünen ölçek YOK. Sticker'lar konu nesnesi oldukları için bekleme hareketi onların "oyunculuğu"dur.
- Her slaytta **en az 1 içerik mikro animasyonu** (sticker süzülmesi sayılmaz).
- Bir slaytta 1–3 hikaye vuruşu dizisi; daha fazlası kalabalık. Kalabalıksa hareketin üçte birini sil.
- Süs metni (durum rozetleri "1. ONAY", sahte hash, sayaç birimleri) içeriği değiştirmez, illüstrasyondur: `data-sudev-deco` ile işaretle ve animasyon planında kullanıcıya göster. Kaynakta olmayan bir İDDİA (yeni sayı, yeni özellik) asla eklenmez.
- Renk anlamı: süreç/aktif = sun, sonuç/onay/geçerli = sea, iptal/hata = ink üstü çizgi ya da flame. Yeşil/kırmızı yok.

## 4. Dikişsiz döngü (her slayt)
- `T` = 8–14 sn (varsayılan 12). Vuruşlar 0.5 sn'de başlar, ödül ~T×0.65'te; ardından sakin bekleme; `R` (= `data-rest`) ≈ T−0.9'da reset başlar, T−0.2'de biter.
- Reset: girişlerin hızlı tersi (0.3–0.5 sn, `power2.in`/`inOut`), hepsi aynı anda. Dolum rayları `scaleY/X → 0`, çizimler `strokeDashoffset → tam`, görünenler `opacity → 0`.
- t=0 durumunu `gsap.set` ile kur; reset tam o değerlere dönmeli. `fromTo` kullan (geri/rastgele seek'te güvenli).
- Sticker bekleme periyodu T'yi tam bölmeli: `duration = T/(2n)`, `yoyo: true`, `repeat: 2n−1`, `ease: sine.inOut`. Dönüş ±2–4°, dikey 8–14px. Her sticker'a farklı n ve faz.
- `tl.set({}, {}, T)` süreyi sabitler (`SUDEV.register` bunu yapar). Sonsuz tekrar (`repeat:-1`) timeline'a YAZILMAZ; oynatıcı ekler.
- `prefers-reduced-motion`: `sudev-slide.js` slaytı R karesinde (her şey kurulu) durdurur. R karesi aynı zamanda statik PPTX/PDF karesidir: kendi başına tam ve okunur olmalı.

## 4b. Teknik tuzaklar (testlerde yakalandı)
- **Transform CSS'te verilmez.** Canlandırılan öğenin başlangıç `rotate/scale/translate` değerini `gsap.set` ile kur; CSS `transform` + GSAP `scaleX` birleşince GSAP CSS'tekini ezer (`gsap_css_transform_conflict`).
- **Kayıt satırı slaytta açık yazılır**: `window.__timelines["<id>"] = tl;` (HyperFrames lint'i statik arar), ardından `SUDEV.register(tl)`.
- **Konumlandırılmış katman içeriği örter**: `position:absolute` bir dolgu katmanı (`inset:0`) sonradan gelen statik SVG'nin üstüne biner → içeriğe `position:relative; z-index:1` ver. Damga/rozet gibi ödül öğelerine `z-index` ver (`text_occluded`).
- **R karesi tamdır**: bir vuruşun öğesi (ör. fotoğraf kartı) sonraki vuruşta kaybolmamalı; küçülüp yerinde kalsın. R karesi statik PPTX/PDF'in ta kendisidir.
- Süs etiketleri (eksen sayıları, rozet, kutu dışına taşan ad) `data-layout-ignore` alır: HyperFrames `text_box_overflow` / `text_below_floor` bunları okuma metni saymaz.
- CSS `transition`/`animation` slaytta YOK (seek edilemez). Sitedeki hover etkileşimleri `sudev-site.css`'te.
- Rastgelelik yok (`Math.random` yerine sabit sıra/değer); saat zamanı yok.

## 5. Site hareketi
- Bölüm girişi (ScrollTrigger, `once: true`): bölüm görüne girince o bölümün mikro hikayesi BİR kez oynar (metin sabit, panel/veri hareket eder). `start: "top 75%"`.
- Hero: slayt gibi dikişsiz döngü sahnesi (kendi timeline'ı, `repeat:-1` oynatıcıda); sayfa dışına çıkınca `pause` (IntersectionObserver).
- Mikro etkileşim yalnız `.btn` hover/active (CSS). Kartlarda hover kalkması yok (UI'da zıplama tell).
- Reduced-motion: ScrollTrigger kurulmaz, her bölüm son karesinde; hero R karesinde durur.

## 6. Yapay görünen hareketler (yapma)
Her öğenin fade+slide-up ile gelmesi · her slaytın aynı girişi · başlığın indikten sonra kayması/büyümesi · UI'da zıplama · tıklama halkaları · başlık/kartta nabız · geç sahnede yavaş itme (push-in) · bilgiyi anlatmayan süs hareketi · aynı ease ve süre her yerde.

## 7. Hareket planı formatı (kullanıcı onayı için)
| # | Slayt | Tek fikir | Şekil | Fiil → nesne | Vuruşlar (zaman) | Ödül | Sticker | Vurgu kelimesi | Süs metni |
|---|---|---|---|---|---|---|---|---|---|
| 3 | Onay akışı | Diploma 3 imzayla zincire yazılır | süreç | imzalanır → imza çizgisi; eklenir → blok | 0.6 imza1 · 1.9 imza2 · 3.2 imza3 · 5.9 blok | 7.6 damga | diploma, parmakizi | zincir | TASLAK/ONAY rozetleri |

## 8. Kontrol araçları
- `node scripts/qa_shots.mjs <slayt.html> --at 0,mid,R,T` → kareler; `qa_loop_seam.mjs` → t=0 vs t=T piksel farkı.
- HyperFrames CLI (kuruluysa): `npx hyperframes snapshot --at 0,0.6,2.9`, `keyframes --shot motion.png --selector '#id'`, `check --json` (`dead_stretch`, `line_unread`, `text_below_floor`).
