#!/usr/bin/env node
// SÜDEV ekran görüntüleri.
//  Slaytlar:  node qa_shots.mjs <slides/*.html> [--at 0,mid,R,T] [--out shots] [--no-text] [--pdf deste.pdf]
//             --no-text: metni gizler, <slug>@<t>.bg.png + <slug>@<t>.text.json (PPTX export için) yazar
//  Site/URL:  node qa_shots.mjs --url <url|dosya.html> [--widths 1440,768,390] [--out shots] [--full]
//  Sticker:   node qa_shots.mjs --sticker <ikon.svg> --out <ad>-t.png [--size 600]
import fs from "node:fs";
import path from "node:path";
import { parseArgs, launch, openSlide, seek, resolveTimes, fileUrl, slug, ensureDir } from "./lib.mjs";

const { files, opts } = parseArgs(process.argv.slice(2));
let browser;

async function slides() {
  if (!files.length) throw new Error("slayt dosyası ver: qa_shots.mjs slides/*.html");
  const out = ensureDir(opts.out || "shots");
  const pdfPages = [];
  for (const f of files) {
    const s = await openSlide(browser, f);
    const times = resolveTimes(opts.at, s);
    for (const t of times) {
      await seek(s.page, t);
      const tag = `${slug(f)}@${fmt(t, s)}`;
      if (opts["no-text"]) {
        const layout = await textLayout(s.page);
        const lang = await s.page.evaluate(() => document.documentElement.lang || "");
        fs.writeFileSync(path.join(out, `${tag}.text.json`), JSON.stringify({ W: s.W, H: s.H, lang, blocks: layout }, null, 1));
        await s.page.evaluate((css) => { const st = document.createElement("style"); st.id = "__sudev_hide"; st.textContent = css; document.head.appendChild(st); }, HIDE_TEXT);
        await s.page.screenshot({ path: path.join(out, `${tag}.bg.png`) });
        await s.page.evaluate(() => document.getElementById("__sudev_hide").remove());
      }
      const p = path.join(out, `${tag}.png`);
      await s.page.screenshot({ path: p });
      if (opts.pdf && t === times[times.length - 1]) pdfPages.push({ p: path.resolve(p), W: s.W, H: s.H });
      console.log(p);
    }
    if (s.errors.length) console.warn(`! ${f}: sayfa hataları: ${s.errors.join(" | ")}`);
    await s.page.close();
  }
  if (opts.pdf) await toPdf(pdfPages, opts.pdf);
}

const fmt = (t, s) => (t === s.rest ? "R" : t === s.T ? "T" : String(t));

// Metni görünmez yapar ama yerleşimi korur (PPTX arka planı için).
// aria-hidden (dekoratif) öğelerin metni arka planda kalır; text.json'a da girmez.
const HIDE_TEXT = `#root *:not([aria-hidden=true], [aria-hidden=true] *){color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}
  #root .ink-sun{background:none!important}`;
async function textLayout(page) {
  return page.evaluate(() => {
    const isInline = (el) => getComputedStyle(el).display === "inline"; // inline-block/flex = kendi kutusu olan blok
    const visible = (el) => { const cs = getComputedStyle(el); return cs.visibility !== "hidden" && Number(cs.opacity) > 0.05 && el.getClientRects().length; };
    const rgb = (c) => { const m = c.match(/\d+(\.\d+)?/g); return m ? "#" + m.slice(0, 3).map((v) => (+v | 0).toString(16).padStart(2, "0")).join("") : "#16181a"; };
    const runStyle = (el) => {
      const cs = getComputedStyle(el);
      let color = rgb(cs.color);
      if ((cs.color.includes(", 0)") || cs.color === "transparent") && cs.backgroundClip === "text") color = "#c25a16";
      return { color, size: parseFloat(cs.fontSize), bold: Number(cs.fontWeight) >= 600, font: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim() };
    };
    const blocks = [];
    for (const el of document.querySelectorAll("#root *")) {
      if (isInline(el) || el.closest("svg") || el.closest("[aria-hidden=true]") || !visible(el)) continue;
      const hasDirectText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!hasDirectText) continue;
      const runs = [];
      const walk = (node, styleEl) => {
        for (const n of node.childNodes) {
          if (n.nodeType === 3) { const t = n.textContent.replace(/\s+/g, " "); if (t.trim() || t === " ") runs.push({ text: t, ...runStyle(styleEl) }); }
          else if (n.nodeName === "BR") runs.push({ text: "\n", ...runStyle(styleEl) });
          else if (n.nodeType === 1 && isInline(n)) walk(n, n);
        }
      };
      walk(el, el);
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      blocks.push({ x: r.left, y: r.top, w: r.width, h: r.height, align: cs.textAlign, lineHeight: parseFloat(cs.lineHeight) || null,
                    letterSpacing: parseFloat(cs.letterSpacing) || 0, upper: cs.textTransform === "uppercase", runs });
    }
    return blocks;
  });
}

async function site() {
  const out = ensureDir(opts.out || "shots");
  const url = /^https?:/.test(opts.url) ? opts.url : fileUrl(opts.url);
  for (const w of String(opts.widths || "1440,768,390").split(",").map(Number)) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 }, reducedMotion: opts.reduced ? "reduce" : "no-preference" });
    await page.goto(url, { waitUntil: "networkidle" }).catch(() => page.goto(url, { waitUntil: "load" }));
    await page.evaluate(() => document.fonts.ready);
    if (opts.full) { // ScrollTrigger girişlerini tetiklemek için yavaşça kaydır
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); });
      await page.waitForTimeout(800);
    }
    const name = (/^https?:/.test(opts.url) ? new URL(opts.url).hostname : slug(opts.url)) + `@${w}.png`;
    const p = path.join(out, name);
    await page.screenshot({ path: p, fullPage: !!opts.full });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    console.log(p + (overflow ? "  ! yatay taşma var" : ""));
    await page.close();
  }
}

async function sticker() {
  const size = Number(opts.size || 600);
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const svg = fs.readFileSync(opts.sticker, "utf8");
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace("<svg", `<svg id="__st" width="${size}" height="${size}"`)}</body></html>`);
  const outFile = typeof opts.out === "string" ? opts.out : slug(opts.sticker) + "-t.png";
  await page.locator("#__st").screenshot({ path: outFile, omitBackground: true });
  console.log(outFile);
  await page.close();
}

async function toPdf(pages, outFile) {
  if (!pages.length) return;
  const { W, H } = pages[0];
  const page = await browser.newPage();
  const imgs = pages.map((p) => `<img src="data:image/png;base64,${fs.readFileSync(p.p).toString("base64")}">`).join("");
  await page.setContent(`<html><head><style>@page{size:${W}px ${H}px;margin:0}body{margin:0}img{display:block;width:${W}px;height:${H}px;page-break-after:always}</style></head><body>${imgs}</body></html>`, { waitUntil: "load" });
  await page.pdf({ path: outFile, width: `${W}px`, height: `${H}px`, printBackground: true });
  console.log(outFile);
  await page.close();
}

browser = await launch();
try {
  if (opts.sticker) await sticker();
  else if (opts.url) await site();
  else await slides();
} finally { await browser.close(); }
