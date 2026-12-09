#!/usr/bin/env node
// SÜDEV destesi → MP4 (HyperFrames, slayt slayt).
// Kullanım: node export_mp4.mjs <deste> [--slides 1,3] [--loops 1] [--quality looks|draft|delivery] [--check-only] [--deck]
//   --check-only : yalnız `hyperframes check` (FFmpeg gerekmez) — HyperFrames uyumluluğu testi
//   --loops N    : her slayt MP4'ü N kez art arda (TV döngüsü); FFmpeg gerekir
//   --deck       : tüm slaytları sırayla tek mp4/deste.mp4 dosyasında birleştir
// Gereksinim: Node ≥ 22.19, render için FFmpeg + FFprobe PATH'te.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { parseArgs, ensureDir } from "./lib.mjs";

const HF = "hyperframes@0.10.27";
const { files, opts } = parseArgs(process.argv.slice(2));
const deck = path.resolve(files[0] || ".");
const shell = fs.readFileSync(path.join(deck, "index.html"), "utf8");
const cfg = JSON.parse(shell.match(/<script type="application\/json" id="deck">([\s\S]*?)<\/script>/)[1]);
const pick = opts.slides ? String(opts.slides).split(",").map((n) => Number(n) - 1) : cfg.slides.map((_, i) => i);
const loops = Number(opts.loops || 1);
const quality = opts.quality || "looks";
const sh = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
const hasFfmpeg = spawnSync("ffmpeg", ["-version"], { stdio: "ignore", shell: true }).status === 0;

if (!opts["check-only"] && !hasFfmpeg) {
  console.error("✗ FFmpeg bulunamadı. Windows: winget install --id Gyan.FFmpeg -e  (sonra terminali yeniden aç)\n  Yalnız uyumluluk testi için: --check-only");
  process.exit(3);
}

const outDir = ensureDir(path.join(deck, "mp4"));
const made = [];
let fail = 0;

for (const i of pick) {
  const s = cfg.slides[i];
  const slug = path.basename(s.src).replace(/\.html?$/, "");
  const proj = ensureDir(path.join(deck, ".hf", slug));
  // proje dosyaları (hyperframes init çıktısının aynısı)
  fs.writeFileSync(path.join(proj, "hyperframes.json"), JSON.stringify({
    $schema: "https://hyperframes.heygen.com/schema/hyperframes.json",
    registry: "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry",
    paths: { blocks: "compositions", components: "compositions/components", assets: "assets" },
    media: { autoProxy: true },
  }, null, 2));
  fs.writeFileSync(path.join(proj, "meta.json"), JSON.stringify({ id: slug, name: slug }, null, 2));
  fs.writeFileSync(path.join(proj, "package.json"), JSON.stringify({ name: slug, private: true, type: "module" }, null, 2));
  const html = fs.readFileSync(path.join(deck, s.src), "utf8").replaceAll("../assets/", "assets/");
  fs.writeFileSync(path.join(proj, "index.html"), html);
  fs.cpSync(path.join(deck, "assets"), path.join(proj, "assets"), { recursive: true });

  console.log(`\n=== ${slug}`);
  const chk = sh("npx", ["--yes", HF, "check"], proj);
  if (chk.status !== 0) { console.log(`✗ ${slug}: hyperframes check başarısız`); fail++; continue; }
  if (opts["check-only"]) { console.log(`✓ ${slug}: check geçti`); continue; }

  const one = path.join(outDir, `${slug}.mp4`);
  const r = sh("npx", ["--yes", HF, "render", "--quality", quality, "-o", one], proj);
  if (r.status !== 0 || !fs.existsSync(one)) { console.log(`✗ ${slug}: render başarısız`); fail++; continue; }
  if (loops > 1) {
    const looped = path.join(outDir, `${slug}.x${loops}.mp4`);
    sh("ffmpeg", ["-y", "-stream_loop", String(loops - 1), "-i", one, "-c", "copy", looped]);
    made.push(looped);
  } else made.push(one);
  console.log(`✓ ${slug} → ${made[made.length - 1]}`);
}

if (opts.deck && made.length > 1 && hasFfmpeg) {
  const list = path.join(outDir, "liste.txt");
  fs.writeFileSync(list, made.map((m) => `file '${m.replace(/\\/g, "/")}'`).join("\n"));
  const all = path.join(outDir, "deste.mp4");
  sh("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", all]);
  console.log(`✓ deste → ${all}`);
}
console.log(fail ? `\n${fail} slayt başarısız` : "\nTamam");
process.exit(fail ? 1 : 0);
