#!/usr/bin/env python3
"""SÜDEV token denetimi.

Kullanım: python -P qa_tokens.py <çıktı-klasörü> [--site]
Tarar: *.html, *.css, *.jsx, *.tsx, *.vue, *.svelte (node_modules, .hf, shots, assets/stickers, assets/logolar hariç)
Hata (✗): palet dışı renk · izinsiz font · sun metin rengi · sun zeminde beyaz metin ·
           slaytta .blueprint / .card.lift ana panel yok · slaytta font < 20px · sitede font < 16px
Uyarı (!): .card olup lift/lift-sm olmayan öğe · slaytta 20–27px metin (yalnız kısa etiketler için) ·
           Tailwind'de palet dışı renk sınıfı (bg-blue-500 gibi)
Çıkış kodu: hata varsa 1.
"""
import re
import sys
from pathlib import Path

for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8")
    except Exception:
        pass

PALETTE = {
    "f7f7f5", "f1f1ef", "ffffff", "16181a", "494d52", "6a6f76", "e4e6e8", "e97e2d", "8f3d0c",
    "bf5316", "046096", "0b2d47", "fdf0e6", "f9dcc6", "17171d",
    # izinli türevler
    "d2651a", "b04a12", "fffdf8", "000000", "c25a16",
}
SUN = "e97e2d"
FONTS_OK = {"jetbrains mono", "ibm plex sans", "ui-monospace", "monospace", "sans-serif", "system-ui",
            "var(--font-mono)", "var(--font-sans)", "inherit", "initial", "unset"}
SKIP_DIRS = {"node_modules", ".git", ".hf", "shots", "stills", "dist", "build", ".next", "mp4", "stickers", "logolar"}
EXTS = {".html", ".htm", ".css", ".jsx", ".tsx", ".js", ".vue", ".svelte"}
TW_COLORS = r"(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}"


def norm_hex(h):
    h = h.lower()
    if len(h) in (3, 4):
        h = "".join(c * 2 for c in h[:3])
    return h[:6]


def rgb_hex(m):
    nums = re.findall(r"[\d.]+%?", m)
    if len(nums) < 3 or any(n.endswith("%") for n in nums[:3]):
        return None
    return "".join(f"{int(float(n)):02x}" for n in nums[:3])


def files(root):
    for p in Path(root).rglob("*"):
        if p.suffix.lower() in EXTS and not (set(p.parts) & SKIP_DIRS) and p.name not in {"gsap.min.js"} and ".min." not in p.name:
            yield p


def strip_noise(text, suffix):
    # gömülü base64/data URI ve <svg> logoları palet denetiminden çıkar
    text = re.sub(r"data:[^\"')\s]+", "", text)
    if suffix in {".html", ".htm"}:
        text = re.sub(r"<script[^>]*src=[^>]*></script>", "", text)
    return text


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    root = Path(sys.argv[1])
    site = "--site" in sys.argv
    errors, warns = [], []

    for f in files(root):
        raw = f.read_text(encoding="utf-8", errors="replace")
        text = strip_noise(raw, f.suffix.lower())
        rel = f.relative_to(root)
        is_slide = f.suffix.lower() in {".html", ".htm"} and "data-composition-id" in raw and not site

        for i, line in enumerate(text.splitlines(), 1):
            where = f"{rel}:{i}"
            # renkler
            for h in re.findall(r"#([0-9a-fA-F]{3,8})\b", line):
                if len(h) in (3, 4, 6, 8) and not re.match(r"^\d+$", h) and norm_hex(h) not in PALETTE:
                    if re.search(r"(href|src|url)\s*[=(]\s*[\"']?[^\"']*#" + h, line):
                        continue  # bağlantı çapası
                    errors.append(f"{where}  palet dışı renk #{h}")
            for m in re.findall(r"rgba?\(([^)]*)\)", line):
                hx = rgb_hex(m)
                if hx and hx not in PALETTE and not m.strip().startswith("var("):
                    errors.append(f"{where}  palet dışı renk rgb({m})")
            # sun metin rengi
            if re.search(r"(?<![-\w])color\s*:\s*(var\(--sun\)|#e97e2d)", line, re.I):
                errors.append(f"{where}  sun metin rengi (AA'dan kalır: 2.8) → sun-deep ya da .ink-sun")
            if re.search(r"\btext-sun\b(?!-)", line):
                errors.append(f"{where}  text-sun (AA'dan kalır) → text-sun-deep")
            if re.search(r"background(-color)?\s*:\s*(var\(--sun\)|#e97e2d)[^;]*;[^}]*\bcolor\s*:\s*(#fff\b|#ffffff|white|var\(--card\))", line, re.I):
                errors.append(f"{where}  sun zeminde beyaz metin (2.8) → ink")
            # fontlar
            for fam in re.findall(r"font-family\s*:\s*([^;}\"]+)", line):
                for name in [x.strip().strip("\"'").lower() for x in fam.split(",")]:
                    if name and name not in FONTS_OK and not name.startswith("var("):
                        errors.append(f"{where}  izinsiz font '{name}'")
            # font boyutu
            for px in re.findall(r"font-size\s*:\s*([\d.]+)px", line):
                v = float(px)
                if site and v < 16:
                    errors.append(f"{where}  font {v}px < 16px (site tabanı)")
                elif is_slide and v < 20:
                    errors.append(f"{where}  font {v}px < 20px (sahne tabanı)")
                elif is_slide and v < 28:
                    warns.append(f"{where}  font {v}px: okunan metin ≥28px olmalı; yalnız kısa etiket/meta için kabul")
            # tailwind palet dışı
            for c in re.findall(r"\b(?:bg|text|border|from|to|via|ring|fill|stroke|shadow)-(" + TW_COLORS + r")\b", line):
                warns.append(f"{where}  Tailwind palet dışı renk sınıfı *-{c}")
            # .card ama gölgesiz
            for cls in re.findall(r"class(?:Name)?=\"([^\"]*)\"", line):
                parts = cls.split()
                if "card" in parts and not ({"lift", "lift-sm"} & set(parts)) and "shadow-lift" not in cls:
                    warns.append(f"{where}  .card sert gölgesiz (ana panelse .lift zorunlu)")

        if is_slide:
            if "blueprint" not in raw:
                errors.append(f"{rel}  slaytta .blueprint ızgara zemini yok")
            if not re.search(r"class=\"[^\"]*\bcard\b[^\"]*\blift\b|class=\"[^\"]*\blift\b[^\"]*\bcard\b", raw):
                errors.append(f"{rel}  slaytta .card.lift ana panel yok")
            if "sudev-logo" not in raw:
                errors.append(f"{rel}  SÜDEV logosu yok")

    for w in warns:
        print("! " + w)
    for e in errors:
        print("✗ " + e)
    print(f"\n{len(errors)} hata, {len(warns)} uyarı")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
