#!/usr/bin/env python3
"""Build data.js and worksheet.html for the Reading the Rings site.

Run from this folder:  python3 generate.py
Sources: ../Applied Missiology - Draft.md (the paper, exported from the Claude Doc)
         extras.json (lens questions, captions, worksheet prompts)
These two files are its only inputs.
"""
import json, re, html, pathlib

HERE = pathlib.Path(__file__).resolve().parent
DRAFT = HERE.parent / "Applied Missiology - Draft.md"
X = json.loads((HERE / "extras.json").read_text(encoding="utf-8"))

def inline(s):
    s = html.escape(s.strip(), quote=False)
    s = re.sub(r"\[([^\]^][^\]]*)\]\((https?://[^)\s]+)\)", r'<a href="\2">\1</a>', s)
    s = re.sub(r"\[\^(\d+)\]", lambda m: f'<sup><a class="fn" href="#n{m.group(1)}" data-n="{m.group(1)}">{m.group(1)}</a></sup>', s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", s)
    return s

def paragraphs(block):
    return [p.strip() for p in re.split(r"\n\s*\n", block) if p.strip()]

def table(block):
    rows = [r for r in block.splitlines() if r.startswith("|")]
    out = []
    for r in rows:
        cells = [c.strip() for c in r.strip().strip("|").split("|")]
        if all(re.fullmatch(r":?-+:?", c) for c in cells):
            continue
        out.append(cells)
    return out[0], out[1:]

def strip_num(t):
    return re.sub(r"^(\d+\.|Appendix [A-Z]\.)\s*", "", t)

text = DRAFT.read_text(encoding="utf-8")
head, *parts = re.split(r"^## ", text, flags=re.M)
sections = {}
for p in parts:
    h, _, body = p.partition("\n")
    sections[h.strip()] = body

def sec(prefix):
    for k, v in sections.items():
        if k.startswith(prefix):
            return k, v
    raise KeyError(prefix)

# ---------- front matter
hp = [p for p in paragraphs(head) if not p.startswith(">")]
full_title = hp[0].lstrip("# ").strip()
title, _, subtitle = full_title.partition(": ")
byline, abstract = hp[1].split(" · ")[0].strip(), hp[2]  # name only; the date stays off the site

# ---------- 1 and 2
t1, b1 = sec("1. "); t2, b2 = sec("2. ")
thesis = re.search(r"\*\*(OneHope's stated.+?)\*\*", b1).group(1)

# ---------- 3: lenses
t3, b3 = sec("3. ")
lenses, sentence, rubric = [], "", ""
for p in paragraphs(b3):
    m = re.match(r"\*\*(.+?)\.\*\*\s*(.*)", p, re.S)
    assert m, p[:60]
    headw, body = m.group(1), m.group(2)
    if headw.startswith("The stranger's sentence"):
        sentence = inline(body)
    elif headw.startswith("The second rubric"):
        rubric = inline(body)
    else:
        name, _, verdict = headw.partition(": ")
        lenses.append({"name": name, "verdict": verdict[0].upper() + verdict[1:], "html": inline(body)})
assert len(lenses) == len(X["lenses"]) == 6, len(lenses)
for l, x in zip(lenses, X["lenses"]):
    l.update(x)
sm = re.search(r"<em>(Here is .+?)</em>", sentence)
sentence_lead, sentence_quote = sentence[: sm.start()].strip(), sm.group(1)

# ---------- appendix A: six marks
_, ba = sec("Appendix A"); _, rows = table(ba)
marks = [{"mark": inline(r[0]), "practice": inline(r[1]), "reading": r[2].lower()} for r in rows]
assert len(marks) == 6

# ---------- 4: why thin, with the chapel and ledger paragraph split
t4, b4 = sec("4. ")
p4 = paragraphs(b4)
last = p4[-1]
m = re.match(r"(.+?building\.)\s*(In the chapel.+?\.)\s*(In the ledger.+?\.)\s*(.+)$", last, re.S)
assert m, "chapel and ledger paragraph changed shape"
why = {"title": strip_num(t4), "pars": [inline(p) for p in p4[:-1]],
       "lead": inline(m.group(1)), "chapel": inline(m.group(2)), "ledger": inline(m.group(3)), "tail": inline(m.group(4))}

# ---------- 5: SWOT
t5, b5 = sec("5. ")
p5 = paragraphs(b5)
swot_intro = inline(p5[0])
blocks = {}
for p in p5[1:]:
    m = re.match(r"\*\*(.+?)\.\*\*\s*(.*)", p, re.S)
    blocks[m.group(1)] = inline(m.group(2))
_, bb = sec("Appendix B"); _, rows = table(bb)
cells = {}
for r in rows:
    for c in r[1:]:
        m = re.match(r"\*\*(\w+)\.\*\*\s*(.*)", c)
        items = []
        for s in re.split(r"(?<=[.)])\s+(?=[A-Z])", m.group(2)):
            s = s.strip()
            if not s:
                continue
            pm = re.search(r"\(([\d,\s]+)\)\.?$", s)
            needs = [int(n) for n in re.findall(r"\d+", pm.group(1))] if pm else []
            label = re.sub(r"\s*\(([\d,\s]+)\)\.?$", ".", s) if pm else s
            items.append({"html": inline(label), "needs": needs})
        cells[m.group(1)] = items
quads = []
for key, name, side, help_ in [("S", "Strengths", "internal", "helpful"), ("W", "Weaknesses", "internal", "harmful"),
                               ("O", "Opportunities", "external", "helpful"), ("T", "Threats", "external", "harmful")]:
    quads.append({"key": key, "name": name, "side": side, "help": help_, "prose": blocks[name], "items": cells[name]})

# ---------- appendix C: ten needs
tc, bc = sec("Appendix C")
needs_lead = inline(next(p for p in paragraphs(bc) if not p.startswith("|")))
_, rows = table(bc)
STATE = {"A": "solid", "B": "dashed", "C": "dotted"}
needs = []
for r in rows:
    cm = re.match(r"([ABC])\.\s*(.+)", r[0]); nm = re.match(r"(\d+)\.\s*(.+)", r[1])
    needs.append({"n": int(nm.group(1)), "cat": cm.group(1), "catName": cm.group(2), "state": STATE[cm.group(1)],
                  "name": inline(nm.group(2)), "response": inline(r[2]), "url": X["links"]["svn"] + "#item-" + nm.group(1)})
assert len(needs) == 10

# ---------- 6, 7, 8
t6, b6 = sec("6. "); t7, b7 = sec("7. "); t8, b8 = sec("8. ")
p7 = paragraphs(b7)
m = re.match(r"(If the applied theology.+?)\s*(A second possibility.+?)\s*(The third is quieter\..+)$", p7[1], re.S)
assert m, "scenario paragraph changed shape"
scenarios = [{"name": n, "html": inline(g)} for n, g in zip(X["scenarioNames"], m.groups())]

# ---------- notes and bibliography
_, bbib = sec("Bibliography")
bib_part, _, _ = bbib.partition("\n[^")
bibliography = [inline(p) for p in paragraphs(bib_part)]
notes = [{"n": int(m.group(1)), "html": inline(m.group(2))} for m in re.finditer(r"^\[\^(\d+)\]:\s*(.+)$", text, re.M)]
refs = set(int(n) for n in re.findall(r"\[\^(\d+)\](?!:)", text))
assert refs == set(n["n"] for n in notes), "footnote mismatch"

data = {
    "title": title, "subtitle": subtitle, "byline": byline, "abstract": abstract, "thesis": inline(thesis), "links": X["links"],
    "intro": {"title": strip_num(t1), "pars": [inline(p) for p in paragraphs(b1)]},
    "method": {"title": strip_num(t2), "pars": [inline(p) for p in paragraphs(b2)]},
    "audit": {"title": strip_num(t3), "lenses": lenses, "sentenceLead": sentence_lead, "sentence": sentence_quote, "rubric": rubric},
    "marks": marks, "why": why,
    "swot": {"title": strip_num(t5), "intro": swot_intro, "quads": quads, "crossings": blocks["Two crossings"], "against": blocks["Against the ten needs"]},
    "needs": needs, "needsTitle": inline(strip_num(tc)), "needsLead": needs_lead,
    "blind": {"title": strip_num(t6), "pars": [inline(p) for p in paragraphs(b6)]},
    "horizon": {"title": strip_num(t7), "lead": inline(p7[0]), "scenarios": scenarios, "close": [inline(p) for p in p7[2:]]},
    "conclusion": {"title": strip_num(t8), "pars": [inline(p) for p in paragraphs(b8)]},
    "notes": notes, "bibliography": bibliography,
    "worksheetTitle": X["worksheet"]["title"],
    "x": {k: X[k] for k in ["figureCaption", "legend", "swotHint", "swotAxes", "horizonHint", "worksheetLead", "worksheetButton"]},
}
out = "// Generated by generate.py from ../Applied Missiology - Draft.md and extras.json. Edit those, not this.\nconst T = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n"
(HERE / "data.js").write_text(out, encoding="utf-8")

# ---------- worksheet.html (method only, no OneHope content)
W = X["worksheet"]; e = html.escape
def lens_block(i, l):
    return (f'<div class="lens"><div class="lh"><span class="num">{i}</span><span class="ln">{e(l["short"])}</span><span class="q">{e(l["question"])}</span><span class="ticks"><span><b></b>Fits</span><span><b></b>Lags</span><span><b></b>Contradicts</span></span></div>'
            f'<div class="cols"><div><div class="see">{e(W["sayLine"])}</div><div class="lines"><i></i><i></i><i></i></div></div>'
            f'<div><div class="see">{e(W["seeLine"])}</div><div class="lines"><i></i><i></i><i></i></div></div></div>'
            f'</div>')
blocks_ws = [lens_block(i, l) for i, l in enumerate(X["lenses"], 1)]
rings = "".join(f'<circle cx="100" cy="100" r="{r}"/>' for r in (15, 31, 45, 59, 73, 87))
ring_nums = "".join(f'<text x="100" y="{100 - r + 4}">{i}</text>' for i, r in enumerate((15, 31, 45, 59, 73, 87), 1))
ws = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{e(W["title"])}: a stranger's audit worksheet</title>
<style>
@page {{ size: letter; margin: 0.5in; }}
* {{ box-sizing: border-box; }}
body {{ font-family: "Helvetica Neue", Arial, sans-serif; color: #000; font-size: 10.5pt; line-height: 1.35; margin: 0; }}
h1 {{ font-size: 22pt; letter-spacing: 0.08em; text-transform: uppercase; margin: 0 0 4pt; font-weight: 900; }}
h1 span {{ font-weight: 300; }}
h2 {{ font-size: 10pt; letter-spacing: 0.14em; text-transform: uppercase; margin: 9pt 0 4pt; border-top: 3pt solid #000; padding-top: 5pt; }}
p {{ margin: 0 0 6pt; }}
.top {{ display: grid; grid-template-columns: 1fr 1.8in; gap: 16pt; align-items: start; }}
ol {{ margin: 0; padding-left: 14pt; }} ol li {{ margin-bottom: 2pt; }}
svg.disc {{ width: 1.8in; height: 1.8in; }} svg.disc circle {{ fill: none; stroke: #000; stroke-width: 0.5; stroke-dasharray: 1.5 2; }} svg.disc text {{ font-size: 6px; text-anchor: middle; fill: #000; }}
.lens {{ border-top: 0.5pt solid #000; padding: 5pt 0 9pt; break-inside: avoid; }}
.num {{ display: inline-block; width: 15pt; height: 15pt; border: 1pt solid #000; border-radius: 50%; text-align: center; font-weight: 700; font-size: 9pt; line-height: 13pt; margin-right: 6pt; }}
.ln {{ font-weight: 900; text-transform: uppercase; letter-spacing: 0.08em; font-size: 9pt; margin-right: 8pt; }} .q {{ font-style: italic; }}
.cols {{ display: grid; grid-template-columns: 1fr 1fr; column-gap: 18pt; margin-top: 5pt; }}
.cols > div:first-child .see {{ border-top: 3pt solid #000; }} .cols > div:last-child .see {{ border-top: 0.5pt solid #000; padding-top: 5.5pt; }}
.see {{ font-size: 7.5pt; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700; padding-top: 3pt; }}
.lines i {{ display: block; border-bottom: 0.5pt solid #000; height: 18pt; }}
.lh {{ display: flex; align-items: center; }} .ticks {{ margin-left: auto; display: flex; gap: 14pt; font-size: 9pt; }} .ticks b {{ display: inline-block; width: 10pt; height: 10pt; border: 1pt solid #000; margin-right: 6pt; vertical-align: -1.5pt; }}
.page2 {{ break-before: page; }}
.blank i {{ display: block; border-bottom: 0.5pt solid #000; height: 16pt; }}
.credit {{ font-size: 8pt; margin-top: 10pt; border-top: 0.5pt solid #000; padding-top: 5pt; }}
</style></head><body>
<h1>Read your own <span>rings</span></h1>
<div class="top"><div><p>{e(W["intro"])}</p><ol>{"".join(f"<li>{e(s)}</li>" for s in W["steps"])}</ol></div>
<svg class="disc" viewBox="0 0 200 200" aria-label="Blank disc of six rings to shade">{rings}{ring_nums}</svg></div>
<h2>Six lenses</h2>
{"".join(blocks_ws[:3])}
<div class="page2">
{"".join(blocks_ws[3:])}
<h2>The stranger's sentence</h2><p>{e(W["sentencePrompt"])}</p><div class="blank"><i></i><i></i></div>
<h2>{e(W["blindTitle"])}</h2>
{"".join(f'<p>{e(b)}</p><div class="blank"><i></i><i></i></div>' for b in W["blind"])}
<h2>Naming</h2><p>{e(W["namePrompt"])}</p><div class="blank"><i></i><i></i></div>
<p class="credit">{e(W["credit"])}</p>
</div></body></html>
"""
(HERE / "worksheet.html").write_text(ws, encoding="utf-8")
print("data.js written:", len(lenses), "lenses,", len(marks), "marks,", sum(len(q["items"]) for q in quads), "SWOT items,", len(needs), "needs,", len(notes), "notes,", len(bibliography), "bibliography entries")
for q in quads:
    print(" ", q["key"], len(q["items"]), [i["needs"] for i in q["items"]])
