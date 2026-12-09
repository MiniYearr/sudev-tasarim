#!/usr/bin/env node
// SÜDEV hareket QA'sı — her slayt için:
//  1) DİKİŞ:   t=0 ile t=T karesi piksel piksel aynı mı (döngü atlamaz)
//  2) İÇERİK:  sticker'lar gizliyken t=0 ile R farklı mı (en az bir içerik mikro animasyonu)
//  3) METİN:   metin blokları 0, R/3, 2R/3, R anlarında aynı yerde ve görünür mü (metin sabit kuralı)
//  4) SÖZLEŞME: tl.duration() == data-duration, sayfa hatası yok
// Kullanım: node qa_loop_seam.mjs <slides/*.html> [--tol 10] [--max 0.0005] [--shots seam-shots]
import path from "node:path";
import { parseArgs, launch, openSlide, seek, diffPng, slug, ensureDir } from "./lib.mjs";

const { files, opts } = parseArgs(process.argv.slice(2));
if (!files.length) { console.error("kullanım: qa_loop_seam.mjs slides/*.html"); process.exit(2); }
const TOL = Number(opts.tol || 10), MAX = Number(opts.max || 0.0005);
const browser = await launch();
let fail = 0;

for (const f of files) {
  const res = [];
  let s;
  try { s = await openSlide(browser, f); }
  catch (e) { console.log(`✗ ${f}\n   ${e.message}`); fail++; continue; }
  const { page, T, rest, dur } = s;

  if (Math.abs(dur - T) > 1e-3) res.push(`✗ SÖZLEŞME timeline ${dur.toFixed(3)}s ≠ data-duration ${T}s`);
  if (!(rest > 0 && rest < T)) res.push(`✗ SÖZLEŞME data-rest (${rest}) 0 ile T arasında olmalı`);

  // 1) dikiş
  await seek(page, 0); const a = await page.screenshot();
  await seek(page, T); const b = await page.screenshot();
  const seam = await diffPng(browser, a, b, TOL);
  res.push(seam.ratio <= MAX ? `✓ DİKİŞ t=0 ≈ t=T (${(seam.ratio * 100).toFixed(3)}% fark)`
                             : `✗ DİKİŞ t=0 ≠ t=T: ${(seam.ratio * 100).toFixed(2)}% piksel, kutu ${JSON.stringify(seam.box)} → reset bu bölgede eksik`);
  if (opts.shots && seam.ratio > MAX) {
    const d = ensureDir(opts.shots);
    await seek(page, 0); await page.screenshot({ path: path.join(d, `${slug(f)}@0.png`) });
    await seek(page, T); await page.screenshot({ path: path.join(d, `${slug(f)}@T.png`) });
  }

  // 2) içerik hareketi (sticker'lar hariç)
  await page.evaluate(() => { const st = document.createElement("style"); st.id = "__nost"; st.textContent = ".sticker,.st{visibility:hidden!important}"; document.head.appendChild(st); });
  await seek(page, 0); const c0 = await page.screenshot();
  await seek(page, rest); const cR = await page.screenshot();
  await page.evaluate(() => document.getElementById("__nost").remove());
  const content = await diffPng(browser, c0, cR, TOL);
  res.push(content.ratio > 0.001 ? `✓ İÇERİK sticker dışı hareket var (${(content.ratio * 100).toFixed(2)}%)`
                                 : `✗ İÇERİK sticker dışında mikro animasyon yok (t=0 ile R aynı)`);

  // 3) metin sabit
  const snap = async (t) => { await seek(page, t); return page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll("#root h1, #root h2, #root h3, #root p, #root li, #root b, #root .lead, #root .hap, #root td, #root th, #root [data-sudev-text]")) {
      if (el.closest("[data-sudev-deco], [aria-hidden=true], svg")) continue;
      const r = el.getBoundingClientRect(); let o = 1, n = el;
      while (n && n.nodeType === 1) { o *= Number(getComputedStyle(n).opacity); n = n.parentElement; }
      out.push({ t: el.textContent.trim().slice(0, 40), x: Math.round(r.left), y: Math.round(r.top), o: +o.toFixed(2) });
    }
    return out; }); };
  const base = await snap(0);
  const moved = new Set();
  for (const t of [rest / 3, (2 * rest) / 3, rest]) {
    const cur = await snap(t);
    cur.forEach((e, i) => { const z = base[i]; if (z && (Math.abs(e.x - z.x) > 1 || Math.abs(e.y - z.y) > 1 || e.o < 0.95 || z.o < 0.95)) moved.add(`"${z.t}"`); });
  }
  res.push(moved.size ? `✗ METİN hareket ediyor/görünmez: ${[...moved].slice(0, 5).join(", ")} (metin sabit olmalı; süs metniyse data-sudev-deco ekle)`
                      : `✓ METİN ${base.length} blok sabit`);

  if (s.errors.length) res.push(`✗ HATA ${s.errors.join(" | ")}`);
  const bad = res.some((r) => r.startsWith("✗"));
  if (bad) fail++;
  console.log(`${bad ? "✗" : "✓"} ${f}  (T=${T}s, R=${rest}s)\n   ${res.join("\n   ")}`);
  await page.close();
}
await browser.close();
console.log(fail ? `\n${fail}/${files.length} slayt başarısız` : `\nTümü geçti (${files.length})`);
process.exit(fail ? 1 : 0);
