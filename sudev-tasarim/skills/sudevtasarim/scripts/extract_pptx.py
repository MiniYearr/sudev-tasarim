#!/usr/bin/env python3
"""PPTX → source_text.json + görseller (denetim aşaması).

Kullanım: python -P extract_pptx.py <sunum.pptx> <deste-klasörü>
Yazar:    <deste>/source_text.json, <deste>/assets/img/sNN-K.<ext>
Gerekir:  pip install python-pptx
Her slayt için: metin blokları (paragraf paragraf, okuma sırasıyla: yukarıdan aşağı, soldan sağa),
tablo hücreleri, konuşmacı notları, görseller ve şekil konumları (düzen ipucu için).
"""
import json
import sys
from pathlib import Path

for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8")
    except Exception:
        pass

from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE
from pptx.util import Emu


def walk(shapes):
    for sh in shapes:
        if sh.shape_type == MSO_SHAPE_TYPE.GROUP:
            yield from walk(sh.shapes)
        else:
            yield sh


def box(sh):
    try:
        return [round(Emu(sh.left).inches, 2), round(Emu(sh.top).inches, 2), round(Emu(sh.width).inches, 2), round(Emu(sh.height).inches, 2)]
    except Exception:
        return None


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(2)
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    img_dir = out / "assets" / "img"
    img_dir.mkdir(parents=True, exist_ok=True)
    prs = Presentation(str(src))
    ratio = round(prs.slide_width / prs.slide_height, 3)
    units = []

    for n, slide in enumerate(prs.slides, 1):
        shapes = sorted(walk(slide.shapes), key=lambda s: ((s.top or 0) // 200000, s.left or 0))
        texts, imgs, layout, title = [], [], [], None
        k = 0
        for sh in shapes:
            if sh.has_text_frame:
                for p in sh.text_frame.paragraphs:
                    t = "".join(r.text for r in p.runs) or p.text
                    t = t.replace("\x0b", "\n").strip()
                    if t:
                        texts.append(t)
                if sh.text_frame.text.strip():
                    layout.append({"tur": "metin", "kutu": box(sh), "ilk": sh.text_frame.text.strip()[:40]})
                    if title is None and getattr(sh, "is_placeholder", False) and "TITLE" in str(sh.placeholder_format.type):
                        title = sh.text_frame.text.strip()
            elif getattr(sh, "has_table", False) and sh.has_table:
                for row in sh.table.rows:
                    for cell in row.cells:
                        if cell.text.strip():
                            texts.append(cell.text.strip())
                layout.append({"tur": "tablo", "kutu": box(sh), "boyut": [len(sh.table.rows), len(sh.table.columns)]})
            elif getattr(sh, "has_chart", False) and sh.has_chart:
                layout.append({"tur": "grafik", "kutu": box(sh), "tip": str(sh.chart.chart_type)})
            if sh.shape_type == MSO_SHAPE_TYPE.PICTURE:
                k += 1
                name = f"s{n:02d}-{k}.{sh.image.ext}"
                (img_dir / name).write_bytes(sh.image.blob)
                imgs.append(f"assets/img/{name}")
                layout.append({"tur": "gorsel", "kutu": box(sh), "dosya": name})
        notes = ""
        if slide.has_notes_slide:
            notes = slide.notes_slide.notes_text_frame.text.strip()
        units.append({"id": f"s{n:02d}", "baslik": title or (texts[0] if texts else f"Slayt {n}"),
                      "metin": texts, "notlar": notes, "gorseller": imgs, "duzen": layout})

    data = {"kaynak": str(src), "oran": "16:9" if abs(ratio - 16 / 9) < 0.05 else ("4:3" if abs(ratio - 4 / 3) < 0.05 else str(ratio)),
            "birimler": units}
    (out / "source_text.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(units)} slayt, oran {data['oran']} → {out / 'source_text.json'}")


if __name__ == "__main__":
    main()
