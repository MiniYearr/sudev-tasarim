# SÜDEV bileşenleri ve yerleşim

Sınıflar `assets/sudev.css` içinde. Referans kompozisyon: UniChain sahnesi (sol sabit metin sütunu + sağda hikaye anlatan panel + kenarlarda sticker + köşelerde logolar).

## Bileşen sözlüğü
| Bileşen | Sınıf | Ne zaman |
|---|---|---|
| Ana panel | `.card.lift` | Slaytın/bölümün hikaye öğesi: süreç, diyagram, ürün ekranı, veri. Her slaytta en az bir tane. |
| İkon kutusu | `.icon-box` (+inline SVG, stroke sun-deep 2.4) | Olgu/özellik listesi maddeleri |
| Olgu satırı | ikon kutusu + `<b>` 30px başlık + `<span>` 25px Plex açıklama | 2–4 madde; bullet listesi yerine |
| Hap | `.hap` (+`.nokta`) | Bölüm/kategori etiketi, üst başlık |
| Durum rozeti | `.badge` (`.is-sea`, `.is-sun`) | Bir sürecin anlık durumu |
| Veri kutusu | `.data-box` | Kod, hash, sayı dizisi, komut |
| Adım topu + ray | daire (2px ink, card → sun dolgu), dikey/yatay ray (rule → sun dolgu) | Sıralı süreç |
| Kağıt nesnesi | `#fffdf8` + 2px ink + `--paper-shadow` | Belge, sertifika, form illüstrasyonu |
| Sticker | `.sticker` (PNG ya da SVG tarifi) | Konu nesnesi; dekoratif, `aria-hidden` |
| Buton (site) | `.btn`, `.btn.is-ghost` | Sert gölgeli, hover'da kalkar, basınca oturur |
| Logo şeridi | `.logo-row` + `.sep` | SÜDEV + proje logosu |

## Kaynak öğe → SÜDEV karşılığı
| Kaynakta | SÜDEV'de |
|---|---|
| Madde işaretli liste | Olgu satırları (ikon kutusu) ya da adım topu + ray (sıra varsa) |
| Tablo | Kart içinde 2px ink çizgili tablo, başlık satırı blush zemin, sayılar mono |
| Grafik | Kart içinde SVG grafik: seriler sun / sea / ink-3, eksenler rule, etiketler mono. Veri kaynaktan birebir |
| Fotoğraf/ekran görüntüsü | 2px ink kenarlı, 8px köşe, `.lift` gölgeli çerçeve; `object-fit: contain`, kırpma yok |
| Alıntı | Büyük mono metin, sol kenarda 6px sun çubuk, kaynak `.meta` |
| Kapak | Sol: hap + ekran başlığı + lead; sağ: konu sticker kümesi ya da ürün paneli; logolar |
| Bölüm arası | Büyük numara (mono 800, sun-deep) + başlık + tek sticker |
| Kapanış/teşekkür | Başlık + iletişim veri kutusu + logolar |
| Hero (site) | Kaynak başlık + lead + buton; sağda sürekli dönen panel sahnesi |
| Özellik ızgarası (site) | `.card.lift` kartlar; her kartta ikon kutusu |

Üç kartı yan yana dizmek, daire içinde ikon, bullet slaytı HyperFrames'in "tell" listesinde. İçeriğin şeklini seç (süreç, önce/sonra, birçoktan biri, sayı, büyüyen diyagram) ve ona uygun düzeni kur.

## Yerleşim (1920×1080)
- Kenar boşluğu 96px. Üst bant (logo/hap) y=36–160, içerik y=190–900, alt bant (logo) y≥960.
- İki sütun varsayılanı: metin x=96 w≈900 · panel x≈1060 w≈764 h≈712. Sticker'lar sütunlar arasındaki boşlukta ve panel kenarlarında, metnin üstüne binmez.
- 4:3 (1440×1080): kenar 72px, metin w≈640, panel w≈600; ya da üstte metin altta panel.
- Logolar: varsayılan **SÜDEV + projenin kendi logosu**, sağ alt köşe, aralarında `.sep`. Kaynakta başka kurum logoları varsa (üniversite, yarışma, sponsor) kaynaktaki yerlerinde tutulur, kaldırılmaz.
- Okuma sırası: başlık → lead → olgular/panel. Bir slaytta tek odak.

## Vurgu kelimesi (.ink-sun)
- Skill karar verir: başlığın anlam taşıyan anahtar kelimesi (kavram, ürün adı, sonuç). Fiil, bağlaç ya da sayı birimi değil.
- Başlık başına en fazla bir kelime/grup; vurgu değeri olan kelime yoksa hiç kullanma.
- Yalnız var olan kelime `<span class="ink-sun">` ile sarılır; metin değişmez.
