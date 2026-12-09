#!/usr/bin/env python3
"""SÜDEV destesi → statik PPTX.

Önce:     node qa_shots.mjs <deste>/slides/*.html --at R --no-text --out <deste>/stills
Kullanım: python -P export_pptx.py <deste> [--flat] [--out dosya.pptx]
  varsayılan: arka plan = metinsiz R karesi (<slug>@R.bg.png), metin = düzenlenebilir metin kutuları (<slug>@R.text.json)
  --flat:     her slayt tek tam görüntü (<slug>@R.png), metin düzenlenemez
Konuşmacı notları index.html JSON adasındaki "notes" alanından gelir.
"""
import json
import re
import sys
from pathlib import Path

for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8")
    except Exception:
        pass

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Pt

EMU_PER_PX = 6350  # 1920px = 13.333in, 1440px = 10in


def upper(text, lang):
    """CSS text-transform: uppercase karşılığı; Türkçe/Azerice'de i→İ, ı→I."""
    if lang.lower().startswith(("tr", "az")):
        text = text.replace("i", "İ").replace("ı", "I")
    return text.upper()


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        sys.exit(2)
    deck = Path(args[0])
    flat = "--flat" in args
    out = Path(args[args.index("--out") + 1]) if "--out" in args else deck / f"{deck.name}.pptx"
    shell = (deck / "index.html").read_text(encoding="utf-8")
    cfg = json.loads(re.search(r'<script type="application/json" id="deck">(.*?)</script>', shell, re.S).group(1))
    W, H = (1440, 1080) if cfg.get("aspect") == "4:3" else (1920, 1080)
    stills = deck / "stills"

    prs = Presentation()
    prs.slide_width, prs.slide_height = Emu(W * EMU_PER_PX), Emu(H * EMU_PER_PX)
    blank = prs.slide_layouts[6]
    missing = []

    for s in cfg["slides"]:
        slug = Path(s["src"]).stem
        slide = prs.slides.add_slide(blank)
        bg = stills / (f"{slug}@R.png" if flat else f"{slug}@R.bg.png")
        if not bg.exists():
            missing.append(bg.name)
            continue
        slide.shapes.add_picture(str(bg), 0, 0, prs.slide_width, prs.slide_height)
        if not flat:
            layout = json.loads((stills / f"{slug}@R.text.json").read_text(encoding="utf-8"))
            for b in layout["blocks"]:
                tb = slide.shapes.add_textbox(Emu(int(b["x"] * EMU_PER_PX)), Emu(int(b["y"] * EMU_PER_PX)),
                                              Emu(int(b["w"] * EMU_PER_PX) + 2 * EMU_PER_PX), Emu(int(b["h"] * EMU_PER_PX)))
                tf = tb.text_frame
                tf.word_wrap = True
                tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
                tf.vertical_anchor = MSO_ANCHOR.TOP
                p = tf.paragraphs[0]
                p.alignment = {"center": PP_ALIGN.CENTER, "right": PP_ALIGN.RIGHT}.get(b.get("align"), PP_ALIGN.LEFT)
                if b.get("lineHeight") and b["runs"]:
                    p.line_spacing = Pt(b["lineHeight"] * 0.5)
                for r in b["runs"]:
                    parts = r["text"].split("\n")
                    for i, part in enumerate(parts):
                        if i > 0:
                            p = tf.add_paragraph()
                            p.alignment = tf.paragraphs[0].alignment
                        if not part:
                            continue
                        run = p.add_run()
                        run.text = upper(part, layout.get("lang", "")) if b.get("upper") else part
                        f = run.font
                        f.size = Pt(r["size"] * 0.5)
                        f.bold = r["bold"]
                        f.name = r["font"] if r["font"] in ("JetBrains Mono", "IBM Plex Sans") else "JetBrains Mono"
                        f.color.rgb = RGBColor.from_string(r["color"].lstrip("#")[:6].upper())
        if s.get("notes"):
            slide.notes_slide.notes_text_frame.text = s["notes"]

    prs.save(out)
    print(f"{len(cfg['slides'])} slayt → {out}")
    if missing:
        print("✗ eksik kareler (önce qa_shots --at R" + ("" if flat else " --no-text") + "):", ", ".join(missing))
        sys.exit(1)
    print("Not: JetBrains Mono / IBM Plex Sans sistemde kurulu değilse PowerPoint yedek fonta düşer.")


if __name__ == "__main__":
    main()
