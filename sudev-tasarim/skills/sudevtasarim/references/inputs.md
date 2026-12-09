# Kaynak okuma (denetim aşaması)

Amaç: kaynağın tam envanteri + birebir metin (`source_text.json`). Metin QA'sı bu dosyaya karşı yapılır.

## source_text.json formatı
```json
{
  "kaynak": "C:/…/sunum.pptx",
  "dil": "tr",
  "birimler": [
    { "id": "s01", "baslik": "Kapak", "metin": ["Diplomanın gerçeğini zincir söyler.", "Üniversite ve kurumlar …"], "notlar": "…", "gorseller": ["img/s01-1.png"] }
  ]
}
```
`birimler` sunumda slayt, sitede sayfa/bölümdür. `metin` dizisi her metin bloğunu (paragraf, başlık, madde, tablo hücresi) ayrı ve birebir tutar.

## Türe göre
| Kaynak | Nasıl okunur |
|---|---|
| **PPTX** | `anthropic-skills:pptx` skill'i ya da `python -P scripts/extract_pptx.py <dosya.pptx> <çıktı-klasörü>`: slayt sırası, şekillerin metni (paragraf paragraf), tablolar, konuşmacı notları, gömülü görseller → `source_text.json` + `assets/img/`. Slayt görüntüsü gerekiyorsa LibreOffice (`soffice --headless --convert-to pdf`) varsa PDF'e çevirip sayfa görüntüsü al. |
| **PDF sunum** | `anthropic-skills:pdf` skill'i: sayfa = slayt; metin blokları, görseller; sayfa görüntülerini Read ile gör (düzeni anlamak için). |
| **HTML/CSS site** | Dosyaları oku: sayfalar, bölümler, mevcut CSS değişkenleri, JS davranışları. Metni DOM sırasıyla çıkar (`python -P scripts/qa_text_diff.py --extract <html> > source_text.json`). |
| **React/Next/Vite** | `package.json` (framework, Tailwind sürümü, UI kütüphanesi), rota haritası, sayfa/bölüm bileşenleri, tema dosyaları. Metin JSX'ten; mümkünse dev sunucusunu çalıştırıp render edilmiş DOM'dan çıkar. |
| **URL** | WebFetch ile içerik + `node scripts/qa_shots.mjs --url <url> --out <klasör>` ile 1440/768/390 ekran görüntüleri. HyperFrames CLI kuruluysa `npx hyperframes capture <url>` sayfayı yerel projeye alır. Çıktı yerel statik HTML olarak yeniden kurulur (kaynak sitenin sunucusuna dokunulmaz). |
| **Ekran görüntüsü** | Read ile görüntüyü incele; metni görüntüden birebir çıkar ve emin olmadığın kelimeleri kullanıcıya sor. Düzen yeniden kurulur. |

## Envanter raporu (kullanıcıya, anim planından önce)
- Kaynak türü, birim sayısı, dil, oran (sunum).
- Birim başına: başlık, metin blok sayısı, görseller, tablo/grafik var mı.
- Bulunan logolar (kaynakta korunacaklar) + proje logosu (yoksa sor: "Projenin logosu var mı?").
- Riskler: aşırı kalabalık slayt, düşük çözünürlüklü görsel, okunamayan metin, telifli font.
