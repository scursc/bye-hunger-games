# reline.py <table.py> : reword lines and/or change their directions, keeping src/s (the text, with its |suffix) and src/d (the
# direction, keyed by the text) in step. table.py defines EDITS = [(old_text, new_text or None, new_direction or None, new_suffix or None)].
# old_text is the template without its |suffix. new_suffix "" drops the suffix. Fails loudly if a line isn't found exactly once.
import sys, glob, json, re, runpy, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
S = {f: open(f, encoding='utf8', newline='').read() for f in glob.glob(str(ROOT / 'src/s/*.js'))}
D = {f: open(f, encoding='utf8', newline='').read() for f in glob.glob(str(ROOT / 'src/d/*.js'))}
q = lambda t: json.dumps(t, ensure_ascii=False)[1:-1]   # as it's written inside "..." in the files
for old, new, dr, suf in runpy.run_path(sys.argv[1])['EDITS']:
    o = q(old)
    hits = [(f, m) for f, s in S.items() for m in re.finditer(r'"' + re.escape(o) + r'(\|[^"]*)?"', s)]
    if new is not None or suf is not None:
        assert len(hits) == 1, f"text found {len(hits)}x: {old}"
        f, m = hits[0]; sx = m[1] or ""
        if suf is not None: sx = "|" + suf if suf else ""
        S[f] = S[f][:m.start()] + '"' + q(new if new is not None else old) + sx + '"' + S[f][m.end():]
    dh = [(f, m) for f, s in D.items() for m in re.finditer(r'"' + re.escape(o) + r'":\s*"((?:[^"\\]|\\.)*)"', s)]
    if dh:
        assert len(dh) == 1, f"direction found {len(dh)}x: {old}"
        f, m = dh[0]
        D[f] = D[f][:m.start()] + '"' + q(new if new is not None else old) + '": "' + q(dr if dr is not None else json.loads('"' + m[1] + '"')) + '"' + D[f][m.end():]
    elif dr is not None:
        sys.exit(f"no direction to change for: {old}")
for f, s in {**S, **D}.items(): open(f, 'w', encoding='utf8', newline='').write(s)
print("ok")
