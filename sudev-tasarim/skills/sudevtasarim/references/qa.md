# Doğrulama

Kurulum (bir kez, skill kendisi yapar): `npm install --prefix <skill>/scripts` (playwright-core; sistem Chrome/Edge kullanılır, tarayıcı indirilmez). Python 3 + `pip install python-pptx` (PPTX için).
`<skill>` = bu SKILL.md'nin klasörü. Script'leri çıktı klasöründen değil, tam yolla çalıştır.

## Sunum destesi — hepsi geçmeden teslim etme
| # | Komut | Geçme ölçütü |
|---|---|---|
| 1 | `python -P <skill>/scripts/qa_tokens.py <deste>` | 0 hata. Uyarıları tek tek değerlendir. |
| 2 | `python -P <skill>/scripts/qa_text_diff.py <deste>/source_text.json <deste>` | Her slayt ✓ (EKSİK/FAZLA/DEĞİŞTİ yok). Süs metni `data-sudev-deco`. |
| 3 | `node <skill>/scripts/qa_loop_seam.mjs <deste>/slides/*.html --shots <deste>/shots/seam` | Her slayt: DİKİŞ ✓, İÇERİK ✓, METİN ✓, sözleşme ✓ |
| 4 | `node <skill>/scripts/qa_deck.mjs <deste>/index.html` | Hazır, gezinme, oynatma, reduced-motion R karesi ✓ |
| 5 | `node <skill>/scripts/qa_shots.mjs <deste>/slides/*.html --at 0,mid,R --out <deste>/shots` | Kareleri **Read ile aç ve bak** (aşağıdaki göz kontrolü) |
| 6 | `node <skill>/scripts/export_mp4.mjs <deste> --check-only` | HyperFrames `check` her slaytta geçer (npx erişimi varsa) |

### Göz kontrolü (her slaytın R karesi + bir ara kare)
- Bir yabancı bu kareyi tek cümleyle anlatabilir mi? Panelin nesnesi ne olduğunu belli ediyor mu?
- Metin taşması, kırpılma, kenara yapışma, sticker'ın metne binmesi var mı?
- Okuma sırası: başlık → lead → panel. Tek odak mı?
- Ara karede: hareket içeriğin fiilini anlatıyor mu, yoksa süs mü? Her slayt farklı mı hareket ediyor?
- R karesinde her vuruşun SONUCU görünüyor mu? (kaybolan öğe = eksik statik kare)
- Konumlandırılmış bir katman ikon/metni örtüyor mu? Ödül öğesi (damga) başka katmanın altında mı?
- Kalabalıksa hareketin üçte birini sil.
Sorunları `t=4.2s · nerede · sorun → değişiklik` biçiminde yaz, P0 (okunmuyor/yanlış/bozuk) ve P1'leri düzelt, yalnız değişeni yeniden çek.

### HyperFrames check — beklenen uyarılar (sorun değil)
`studio_missing_editable_id` (id ver, zararsız), `timeline_track_too_dense`, `nested_structure_needs_subcomposition` (slaytlar bilerek tek dosya), `audio_none`. **Hata (✗) varsa düzelt**; özellikle `gsap_timeline_not_registered`, `gsap_css_transform_conflict`, `text_occluded`, `text_box_overflow`.

## Web sitesi
| # | Komut | Ölçüt |
|---|---|---|
| 1 | `python -P <skill>/scripts/qa_tokens.py <proje>-sudev --site` | 0 hata |
| 2 | `python -P <skill>/scripts/qa_text_diff.py <kaynak_metin.json> <proje>-sudev` | metin birebir |
| 3 | `node <skill>/scripts/qa_shots.mjs --url <proje>-sudev/index.html --widths 1440,1024,768,390 --full --out shots` | Yatay taşma yok; Read ile bak |
| 4 | aynı + `--reduced` | Bölümler son karelerinde, hero R'de |
| 5 | build (`npm run build`) varsa | Hatasız |
| 6 | `git diff`/dosya karşılaştırması: orijinal klasör | Değişmemiş |

## Erişilebilirlik (her çıktı)
- Kontrast: `tokens.md` tablosu; `qa_tokens` sun-metin ve sun-üstü-beyazı yakalar, diğer kombinasyonları göz kontrolünde tabloyla doğrula.
- Font tabanı: sahnede okunan ≥28px (etiket ≥20px), sitede ≥16px.
- Alt metin: logolar anlamlı `alt`, sticker ve süs `aria-hidden="true"` / `alt=""`.
- Sitede klavye: Tab ile gezinince `:focus-visible` halkası görünür.
- Reduced-motion: deste ve sitede test edildi (yukarıda).

## REVIEW.md (çıktı kökünde)
Yaptığın tasarım kararları (vurgu kelimeleri, sticker seçimleri, süs metinleri), ölçtüklerin ve yalnız gözle baktıkların, en zayıf slayt/bölüm ve zaman olsa neyi değiştireceğin, bilerek bıraktığın uyarılar ve nedeni.
