#!/usr/bin/env node
// SÜDEV deste kabuğu QA'sı: node qa_deck.mjs <deste/index.html> [--shots klasör]
//  - her slayt iframe'i SUDEV.register etti mi
//  - → / ← gezinme numarayı ve aktif slaytı değiştiriyor mu, aktif slayt oynuyor mu, önceki durdu mu
//  - reduced-motion: aktif slayt R karesinde duruyor mu, geçiş kesme mi
import path from "node:path";
import { parseArgs, launch, fileUrl, ensureDir } from "./lib.mjs";

const { files, opts } = parseArgs(process.argv.slice(2));
const deck = files[0];
if (!deck) { console.error("kullanım: qa_deck.mjs deste/index.html"); process.exit(2); }
const browser = await launch();
const out = [];
let fail = 0;
const ok = (c, m) => { out.push((c ? "✓ " : "✗ ") + m); if (!c) fail++; };

async function run(reduced) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, reducedMotion: reduced ? "reduce" : "no-preference" });
  const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(fileUrl(deck), { waitUntil: "load" });
  const n = await page.evaluate(() => JSON.parse(document.getElementById("deck").textContent).slides.length);
  // iframe'lerin kayıt olmasını bekle
  const frames = () => page.frames().filter((f) => f !== page.mainFrame());
  const deadline = Date.now() + 25000;
  let ready = [];
  while (Date.now() < deadline) {
    ready = await Promise.all(frames().map((f) => f.evaluate(() => !!(window.__sudev && window.__sudev.tl)).catch(() => false)));
    if (ready.length === n && ready.every(Boolean)) break;
    await page.waitForTimeout(300);
  }
  const state = async () => Promise.all(frames().map((f) => f.evaluate(() => ({ id: __sudev.id, t: +__sudev.tl.time().toFixed(2), playing: !__sudev.tl.paused(), rest: __sudev.rest })).catch(() => null)));
  const label = reduced ? "[reduced] " : "";

  if (!reduced) {
    ok(ready.length === n && ready.every(Boolean), `${label}${n} slaytın hepsi hazır (${ready.filter(Boolean).length}/${n})`);
    await page.waitForTimeout(700);
    let s = await state();
    ok(s[0] && s[0].playing, `${label}1. slayt oynuyor (t=${s[0] && s[0].t})`);
    if (n > 1) {
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(1500);
      s = await state();
      const num = await page.textContent("#no");
      ok(num.replace(/\s/g, "").startsWith("02/"), `${label}→ sonrası numara "${num.trim()}"`);
      ok(s[1] && s[1].playing && s[0] && !s[0].playing, `${label}→ sonrası 2. slayt oynuyor, 1. durdu`);
      if (opts.shots) await page.screenshot({ path: path.join(ensureDir(opts.shots), "deck@2.png") });
      await page.keyboard.press("ArrowLeft");
      await page.waitForTimeout(1500);
      ok((await page.textContent("#no")).replace(/\s/g, "").startsWith("01/"), `${label}← geri dönüş`);
    }
  } else {
    await page.waitForTimeout(1500);
    const s = await state();
    ok(s[0] && !s[0].playing && Math.abs(s[0].t - s[0].rest) < 0.05, `${label}1. slayt R karesinde duruyor (t=${s[0] && s[0].t}, R=${s[0] && s[0].rest})`);
  }
  ok(!errs.length, `${label}kabukta sayfa hatası yok ${errs.join(" | ")}`);
  await page.close();
}

await run(false);
await run(true);
await browser.close();
console.log(out.join("\n"));
process.exit(fail ? 1 : 0);
