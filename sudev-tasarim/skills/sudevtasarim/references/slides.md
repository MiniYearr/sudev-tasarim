# Sunum destesi üretimi

## Çıktı yapısı
```
<kaynak-adı>-sudev/
  index.html              ← assets/deck-shell.html kopyası; JSON adası doldurulur
  assets/
    sudev.css  sudev-slide.js
    fonts/                  ← assets/fonts (yerel woff2 + fonts.css; çevrimdışı)
    vendor/gsap.min.js      ← assets/vendor (CDN yok; stant/sınıf ağı olmadan çalışır)
    logolar/sudev-logo.svg  logolar/<proje-logo>
    stickers/*.png          ← yalnız kullanılanlar
    img/                    ← kaynaktan çıkarılan görseller
  slides/
    01-<slug>.html  02-<slug>.html …   ← her biri bağımsız HyperFrames kompozisyonu
  source_text.json         ← denetim aşamasında kaynaktan birebir çıkarılan metin (QA için)
  ANIM-PLAN.md             ← onaylanan hareket planı
  REVIEW.md                ← QA sonuçları ve kararlar
```
Kaynak klasör/dosya hiçbir zaman değiştirilmez. Deste **tamamen çevrimdışı** çalışır: font ve GSAP CDN'den değil `assets/` içinden yüklenir.

## Kurallar
- **1:1 eşleme**: kaynak slayt N → `slides/NN-*.html`. Birleştirme/bölme yok. Kaynak slayt çok kalabalıksa metni küçültme sınırına (okunan ≥28px) kadar düzeni sıkılaştır; sığmıyorsa kullanıcıya bildir, metni kısaltma.
- **Metin birebir**: kaynak metnin her karakteri korunur (yazım, büyük/küçük harf, noktalama). Yalnız satır kırılımı ve vurgu `<span>` eklenebilir. Konuşmacı notları varsa `index.html` JSON'unda `notes` alanına taşınır.
- **Dil**: kaynağın dili. `<html lang>` buna göre.
- **Boyut**: varsayılan 16:9 (1920×1080). Kullanıcı 4:3 isterse `aspect: "4:3"` ve slaytlar 1440×1080 (`data-width="1440"`, viewport ve #root genişliği 1440). Bir deste tek oran kullanır.
- Her slayt: `slide-template.html` sözleşmesi, `.blueprint` zemin, en az bir `.card.lift` ana panel, en az bir içerik mikro animasyonu, SÜDEV + proje logosu.
- `data-composition-id` deste içinde benzersiz: `s01-kapak`, `s02-problem` …
- Slayt dosyaları HTTP sunucusu olmadan `file://` ile çalışmalı (iframe ↔ kabuk iletişimi postMessage ile; doğrudan erişim yok).

## Kabuk (index.html)
- `assets/deck-shell.html` → `index.html`. Yalnız JSON adası düzenlenir: `aspect`, `transition` (`perde` varsayılan, `kart`, `kesme`), `slides[{src,title,notes?}]`.
- Her slayt aktifken kendi içinde dikişsiz döner; ←/→ ile geçilir. İlerleme rayı + `NN / NN` numarası kabukta (slayt dosyasında değil).
- Reduced-motion: geçişler kesmeye döner, slaytlar R karesinde durur.

## Slayt tipi → düzen önerisi
| Kaynak slayt | SÜDEV düzeni |
|---|---|
| Kapak | Sol: hap (kurum/etkinlik) + ekran başlığı + lead · Sağ: konu sticker kümesi (2–3) ya da ürün paneli · Logolar sağ alt |
| Gündem/içindekiler | Adım topları + ray (dikey), her madde bir adım; aktif bölüm sun |
| Problem | Sol metin · Sağ panel: sorunun nesnesi (sahte belge, kırık zincir, uzun kuyruk) ve sorunu gösteren vuruş |
| Çözüm/yöntem | Süreç paneli: adım topları + ray + girdi→çıktı nesnesi |
| Mimari/diyagram | Kart içinde büyüyen diyagram: bileşenler adlandırıldıkça belirir, bağlantılar çizilir (strokeDashoffset) |
| Sonuç/veri | Kart içinde grafik; sayı `steps` ya da sayaçla oturur; ödül = en önemli sayı |
| Ekip | Kişi kartları (`.card.lift-sm`), fotoğraf çerçeveli; tek mikro vuruş (rozetlerin oturması) |
| Zaman çizelgesi | Yatay ray, kilometre taşları sırayla dolar |
| Teşekkür/iletişim | Başlık + veri kutusu (e-posta/link) + logolar |

## Kaynak görseller
- PPTX/PDF'teki görselleri çıkar (`assets/img/`), 2px ink kenarlı `.lift` çerçevede, `object-fit: contain`. Kırpma yok; dört kenarı kontrol et.
- Kaynak logolarını koru; SÜDEV logosunu ekle.
