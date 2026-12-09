// SÜDEV QA ortak yardımcıları (playwright-core + sistem Chrome/Edge).
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";

export function parseArgs(argv) {
  const files = [], opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
      opts[k] = v;
    } else files.push(a);
  }
  return { files: expand(files), opts };
}

// Windows'ta kabuk glob'u açmayabilir: "slides/*.html" gibi basit desenleri burada aç.
function expand(list) {
  const out = [];
  for (const f of list) {
    if (!f.includes("*")) { out.push(f); continue; }
    const dir = path.dirname(f), re = new RegExp("^" + path.basename(f).replace(/\./g, "\\.").replace(/\*/g, ".*") + "$");
    fs.readdirSync(dir).filter((n) => re.test(n)).sort().forEach((n) => out.push(path.join(dir, n)));
  }
  return out;
}

export async function launch() {
  for (const channel of ["chrome", "msedge"]) {
    try { return await chromium.launch({ channel, headless: true }); } catch (_) { /* sıradaki */ }
  }
  try { return await chromium.launch({ headless: true }); }
  catch (e) { throw new Error("Chrome/Edge bulunamadı. Chrome kur ya da `npx playwright install chromium`.\n" + e.message); }
}

export const fileUrl = (p) => pathToFileURL(path.resolve(p)).href;

// Slaytı aç, SUDEV.register'ı bekle, {id,T,rest,W,H} döndür.
export async function openSlide(browser, file, extra = {}) {
  const html = fs.readFileSync(file, "utf8");
  const W = Number((html.match(/data-width="(\d+)"/) || [])[1] || 1920);
  const H = Number((html.match(/data-height="(\d+)"/) || [])[1] || 1080);
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1, ...extra });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(fileUrl(file), { waitUntil: "load" });
  await page.waitForFunction(() => !!(window.__sudev && window.__sudev.tl), null, { timeout: 30000 })
    .catch((e) => { throw new Error(`${file}: SUDEV.register çağrılmadı (timeline yok). ${e.message.split("\n")[0]} Hatalar: ${errors.join(" | ")}`); });
  const info = await page.evaluate(() => ({ id: __sudev.id, T: __sudev.T, rest: __sudev.rest, dur: __sudev.tl.duration() }));
  return { page, ...info, W, H, errors };
}

export async function seek(page, t) {
  await page.evaluate((t) => { const tl = window.__sudev.tl; tl.repeat(0); tl.pause(); tl.seek(t, false); }, t);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// "0,mid,R,T,3.5" → sayılar
export function resolveTimes(spec, { T, rest }) {
  return String(spec || "0,mid,R,T").split(",").map((s) => s.trim()).map((s) =>
    s === "R" ? rest : s === "T" ? T : s === "mid" ? +(rest / 2).toFixed(3) : Number(s));
}

// İki PNG tamponunu tarayıcıda karşılaştır: kanal farkı > tol olan piksel oranı.
export async function diffPng(browser, a, b, tol = 10) {
  const page = await browser.newPage();
  const r = await page.evaluate(async ({ a, b, tol }) => {
    const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = "data:image/png;base64," + s; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return { ratio: 1, count: -1 };
    const c = document.createElement("canvas"); c.width = ia.width; c.height = ia.height;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, c.width, c.height).data;
    x.clearRect(0, 0, c.width, c.height); x.drawImage(ib, 0, 0); const db = x.getImageData(0, 0, c.width, c.height).data;
    let n = 0, minX = 1e9, minY = 1e9, maxX = -1, maxY = -1;
    for (let i = 0; i < da.length; i += 4) {
      if (Math.abs(da[i] - db[i]) > tol || Math.abs(da[i + 1] - db[i + 1]) > tol || Math.abs(da[i + 2] - db[i + 2]) > tol) {
        n++; const p = i / 4, px = p % c.width, py = (p / c.width) | 0;
        if (px < minX) minX = px; if (py < minY) minY = py; if (px > maxX) maxX = px; if (py > maxY) maxY = py;
      }
    }
    return { ratio: n / (c.width * c.height), count: n, box: n ? [minX, minY, maxX, maxY] : null };
  }, { a: a.toString("base64"), b: b.toString("base64"), tol });
  await page.close();
  return r;
}

export const slug = (file) => path.basename(file).replace(/\.html?$/i, "");
export function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); return d; }
