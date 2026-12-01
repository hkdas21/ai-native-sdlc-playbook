#!/usr/bin/env bash
# Quality gate for the playbook site.
#
# Builds with a base path, then checks every page: title, language, viewport, one h1,
# unique ids, leftover template markers, broken internal links and anchors, tab wiring,
# valid walk-through data, and banned characters. Optionally loads every page in Chromium.
#
# Usage:
#   bash scripts/check-site.sh              # build + static checks
#   bash scripts/check-site.sh --browser    # also the browser smoke test (needs: npm install)
#   SHOTS=/tmp/shots bash scripts/check-site.sh --browser   # plus full-page screenshots
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export BASE_PATH="${BASE_PATH-/$(basename "$ROOT")}"
BROWSER=0
[ "${1:-}" = "--browser" ] && BROWSER=1

echo "[1/3] Build with BASE_PATH='$BASE_PATH'"
bash "$ROOT/scripts/build.sh" > /dev/null

echo "[2/3] Static checks"
ROOT="$ROOT" python3 - <<'PY'
import os, re, json, pathlib, html.parser, sys
root = pathlib.Path(os.environ['ROOT']); pub = root / 'public'; base = os.environ['BASE_PATH'].rstrip('/')
fails = []
def fail(f, msg): fails.append(f'{f.relative_to(pub)}: {msg}')

class P(html.parser.HTMLParser):
    def __init__(s):
        super().__init__(); s.ids = []; s.links = []; s.h1 = 0; s.title = ''; s.in_title = False; s.lang = None; s.viewport = False; s.controls = []; s.json = []
    def handle_starttag(s, tag, a):
        a = dict(a)
        if tag == 'html': s.lang = a.get('lang')
        if tag == 'h1': s.h1 += 1
        if tag == 'title': s.in_title = True
        if tag == 'meta' and a.get('name') == 'viewport': s.viewport = True
        if 'id' in a: s.ids.append(a['id'])
        for k in ('href', 'src'):
            if a.get(k) is not None: s.links.append(a[k])
        if a.get('aria-controls'): s.controls.append(a['aria-controls'])
        for k in ('data-lanes', 'data-tok'):
            if a.get(k) is not None: s.json.append((k, a[k]))
    def handle_endtag(s, tag):
        if tag == 'title': s.in_title = False
    def handle_data(s, d):
        if s.in_title: s.title += d

pages = sorted(pub.rglob('*.html')); parsed = {}
for f in pages:
    t = f.read_text(encoding='utf-8'); p = P(); p.feed(t); parsed[f] = p
    if not p.title.strip(): fail(f, 'no <title>')
    if not p.lang: fail(f, 'no lang on <html>')
    if not p.viewport: fail(f, 'no viewport meta')
    if p.h1 != 1: fail(f, f'{p.h1} h1 elements (want 1)')
    if re.search(r'\{\{[A-Z_]+\}\}|<!-- @site-', t): fail(f, 'unreplaced template marker')
    dup = {i for i in p.ids if p.ids.count(i) > 1}
    if dup: fail(f, f'duplicate ids: {sorted(dup)[:5]}')
    for c in p.controls:
        if c not in p.ids: fail(f, f'aria-controls points to missing id {c}')
    for k, v in p.json:
        try: json.loads(v)
        except Exception as e: fail(f, f'bad JSON in {k}: {e}')

def target(f, u):
    path, _, frag = u.partition('#'); path = path.split('?')[0]
    if not path: return f, frag
    if path.startswith('/'):
        if base and not (path == base or path.startswith(base + '/')): return None, 'base'
        rel = path[len(base):].lstrip('/')
        t = pub / rel
    else:
        t = f.parent / path
    if t.is_dir(): t = t / 'index.html'
    return t, frag

for f, p in parsed.items():
    for u in sorted(set(p.links)):
        if re.match(r'^(https?:|mailto:|tel:|data:|//)', u): continue
        t, frag = target(f, u)
        if t is None: fail(f, f"link '{u}' is missing the base path (use {{{{BP}}}})"); continue
        if not t.exists(): fail(f, f"link '{u}' not found"); continue
        if frag and t.suffix == '.html':
            tp = parsed.get(t)
            if tp and frag not in tp.ids: fail(f, f"link '{u}': no element with id '{frag}'")

for f in (root / 'site').rglob('*'):
    if f.is_file() and f.suffix in ('.html', '.css', '.js'):
        t = f.read_text(encoding='utf-8')
        if '\u2014' in t or '&mdash;' in t: fails.append(f'site/{f.relative_to(root / "site")}: em dash (house style: none)')

for x in fails: print('  FAIL', x)
print(f'      {len(pages)} page(s), {len(fails)} problem(s)')
sys.exit(1 if fails else 0)
PY

echo "[3/3] Browser smoke test"
if [ "$BROWSER" = 1 ]; then
  node "$ROOT/scripts/browser-check.js" "$ROOT/public" "$BASE_PATH"
else
  echo "      skipped (pass --browser to run it)"
fi
echo "GATE: PASS"
