#!/usr/bin/env python3
"""SÜDEV metin birebirlik kontrolü ("metne hiç dokunulmaz" kuralı).

Karşılaştır:  python -P qa_text_diff.py <source_text.json> <çıktı.html | klasör | slides/*.html>
Çıkar:        python -P qa_text_diff.py --extract <kaynak.html> [...]   → source_text.json biçiminde stdout

Kurallar:
- Görünür metin karşılaştırılır; <script>, <style>, <template>, alt/title öznitelikleri,
  aria-hidden="true" ve data-sudev-deco işaretli öğeler sayılmaz.
- Sunum: slides/NN-*.html dosyaları sırayla source_text.json'daki birimlere eşlenir (NN = 1'den başlar).
  Diğer: birimde "dosya" alanı varsa o dosyayla, yoksa tüm metin tek havuzda karşılaştırılır.
- Blok sırası serbest (yeniden kurgulama); her kaynak blok çıktıda aynen geçmeli. Boşluk/satır kırılımı
  normalize edilir; harf, büyük/küçük harf, noktalama ve blok içi kelime sırası birebir olmalı.
Çıkış kodu: fark varsa 1.
"""
import difflib
import json
import re
import sys
import unicodedata
from html.parser import HTMLParser
from pathlib import Path

for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8")
    except Exception:
        pass

VOID = {"br", "img", "hr", "input", "meta", "link", "source", "wbr", "area", "base", "col", "embed", "param", "track"}
SKIP_TAGS = {"script", "style", "template", "noscript", "head", "title"}
BLOCK = {"p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "td", "th", "section", "article", "header", "footer",
         "blockquote", "figcaption", "dt", "dd", "button", "label", "caption", "tr", "main", "aside", "nav", "a"}


class TextGrab(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []      # (tag, skip)
        self.blocks = [[]]

    def _skipping(self):
        return any(s for _, s in self.stack)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        skip = tag in SKIP_TAGS or a.get("aria-hidden") == "true" or "data-sudev-deco" in a or tag == "svg"
        if tag in BLOCK or tag == "br":
            self.blocks.append([])
        if tag not in VOID:
            self.stack.append((tag, skip))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break
        if tag in BLOCK:
            self.blocks.append([])

    def handle_data(self, data):
        if not self._skipping():
            self.blocks[-1].append(data)

    def texts(self):
        out = []
        for b in self.blocks:
            t = norm("".join(b))
            if t:
                out.append(t)
        return out


def norm(s):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", s)).strip()


def grab(path):
    g = TextGrab()
    g.feed(Path(path).read_text(encoding="utf-8", errors="replace"))
    return g.texts()


def tokens(blocks):
    return " ".join(blocks).split()


def html_files(args):
    out = []
    for a in args:
        p = Path(a)
        if p.is_dir():
            sl = p / "slides"
            base = sl if sl.is_dir() else p
            out += sorted(x for x in base.rglob("*.htm*") if not ({"node_modules", ".hf", "shots"} & set(x.parts)))
        elif "*" in a:
            out += sorted(Path(p.parent).glob(p.name))
        else:
            out.append(p)
    return out


def compare(label, src_blocks, out_blocks):
    """Blok sırasından bağımsız, blok içinde birebir.
    Her kaynak blok (norm) çıktı metninde aynen geçmeli; eşleşenler düşülür, kalan çıktı kelimeleri FAZLA sayılır."""
    pool = " " + " ".join(norm(b) for b in out_blocks) + " "
    issues = []
    for b in sorted((norm(x) for x in src_blocks if norm(x)), key=len, reverse=True):
        key = " " + b + " "
        if key in pool:
            pool = pool.replace(key, " §§ ", 1)
        elif b in pool:  # kelime sınırı dışında da geçiyor (noktalama bitişik)
            pool = pool.replace(b, "§§", 1)
        else:
            cand = max((norm(o) for o in out_blocks), key=lambda o: difflib.SequenceMatcher(a=b, b=o).ratio(), default="")
            r = difflib.SequenceMatcher(a=b, b=cand).ratio() if cand else 0
            issues.append(f"  DEĞİŞTİ «{b}» → «{cand}»" if r > 0.6 else f"  EKSİK   «{b}»")
    extra = [t for t in pool.split() if t != "§§"]
    if extra:
        issues.append(f"  FAZLA   «{' '.join(extra)}»   (süsse data-sudev-deco ekle)")
    n_src = len(tokens(src_blocks))
    print(("✓ " if not issues else "✗ ") + f"{label}: {len(src_blocks)} blok / {n_src} kelime kaynak, {len(tokens(out_blocks))} kelime çıktı")
    for x in issues[:40]:
        print(x)
    if len(issues) > 40:
        print(f"  … {len(issues) - 40} fark daha")
    return not issues


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        sys.exit(2)
    if args[0] == "--extract":
        units = [{"id": f"u{i + 1:02d}", "dosya": str(p), "metin": grab(p)} for i, p in enumerate(html_files(args[1:]))]
        print(json.dumps({"kaynak": args[1:], "birimler": units}, ensure_ascii=False, indent=1))
        return

    src = json.loads(Path(args[0]).read_text(encoding="utf-8"))
    units = src["birimler"]
    outs = html_files(args[1:])
    ok = True
    slide_files = [p for p in outs if re.match(r"^\d{2}-", p.name) and p.parent.name == "slides"]

    if slide_files:
        if len(slide_files) != len(units):
            print(f"✗ 1:1 eşleme bozuk: {len(units)} kaynak birim, {len(slide_files)} slayt dosyası")
            ok = False
        for u, f in zip(units, slide_files):
            ok &= compare(f"{u['id']} ↔ {f.name}", u["metin"], grab(f))
    elif all("dosya" in u for u in units):
        by_name = {Path(p).name: p for p in outs}
        for u in units:
            f = by_name.get(Path(u["dosya"]).name)
            if not f:
                print(f"✗ {u['id']}: çıktıda {Path(u['dosya']).name} yok")
                ok = False
                continue
            ok &= compare(f"{u['id']} ↔ {f}", u["metin"], grab(f))
    else:
        ok &= compare("tüm metin", sum((u["metin"] for u in units), []), sum((grab(f) for f in outs), []))

    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
