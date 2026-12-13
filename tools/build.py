# 실험실 조립: src/*.js → lab.js, lab.json + 공용 틀(tools/tpl_*.html) → index.html
# 공용 틀은 다른 PC의 _labkit(mklab.py)이 만든 레이저 실험실 index.html 에서 떼어 온 것과 같다.
import json, pathlib, re, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = sorted((ROOT / "src").glob("*.js"))
lab = "\n".join(p.read_text(encoding="utf-8").rstrip() + "\n" for p in src)
(ROOT / "lab.js").write_text(lab, encoding="utf-8", newline="\n")

meta = json.loads((ROOT / "lab.json").read_text(encoding="utf-8"))
head = (ROOT / "tools" / "tpl_head.html").read_text(encoding="utf-8")
tail = (ROOT / "tools" / "tpl_tail.html").read_text(encoding="utf-8")

def sub(pat, rep, s, n=1):
    out, k = re.subn(pat, lambda m: rep, s, count=n, flags=re.S)
    assert k == n, pat
    return out

esc = lambda s: html.escape(s, quote=True)
head = sub(r"<title>.*?</title>", f"<title>{esc(meta['title'])}</title>", head)
head = sub(r'<meta name="description" content=".*?">', f'<meta name="description" content="{esc(meta["desc"])}">', head)
head = sub(r"<text y='.9em' font-size='90'>.*?</text>", f"<text y='.9em' font-size='90'>{meta['icon']}</text>", head)
head = sub(r"<h1>.*?</h1>", f"<h1>{meta['icon']} {esc(meta['h1'])}<small>{esc(meta['sub'])}</small></h1>", head)
head = sub(r'<canvas id="c" aria-label=".*?">', f'<canvas id="c" aria-label="{esc(meta["aria"])} 드래그하여 돌리고 휠로 확대합니다.">', head)
# 실험실별 CSS: 공용 CSS 끝(#sel b 규칙 뒤)부터 @media 앞까지를 바꾼다
m = re.search(r"#sel b \{ color: var\(--ink\); \}\n", head)
i = head.index("@media (max-width: 860px)")
head = head[: m.end()] + meta["css"].rstrip() + "\n" + head[i:]

(ROOT / "index.html").write_text(head + lab + tail, encoding="utf-8", newline="\n")
print("index.html", len(head + lab + tail), "bytes;", len(src), "src files")
