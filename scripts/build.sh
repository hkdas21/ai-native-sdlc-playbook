#!/usr/bin/env bash
# Build the playbook into public/. Needs only bash and Python 3.
#
# Copies site/ to public/ and, in every .html, .css and .js file, replaces:
#   {{BP}}               the base path (BASE_PATH, for example /ai-native-sdlc-playbook; empty for a custom domain)
#   {{REPO_URL}}         the repository URL (REPO_URL, or derived from GITHUB_REPOSITORY in Actions)
#   <!-- @site-head -->  site/_partials/head.html
#   <!-- @site-header --> site/_partials/header.html
#   <!-- @site-footer --> site/_partials/footer.html
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/site"
OUT="$ROOT/public"
BP="${BASE_PATH:-}"
BP="${BP%/}"
if [ -z "${REPO_URL:-}" ]; then
  if [ -n "${GITHUB_REPOSITORY:-}" ]; then REPO_URL="${GITHUB_SERVER_URL:-https://github.com}/${GITHUB_REPOSITORY}"
  else REPO_URL="$(git -C "$ROOT" config --get remote.origin.url 2>/dev/null | sed -E 's#^git@github.com:#https://github.com/#; s#\.git$##' || true)"; fi
fi
REPO_URL="${REPO_URL:-https://github.com}"

rm -rf "$OUT"
cp -R "$SRC" "$OUT"
rm -rf "$OUT/_partials"
touch "$OUT/.nojekyll"

BP="$BP" REPO_URL="$REPO_URL" SRC="$SRC" OUT="$OUT" python3 - <<'PY'
import os, pathlib
src, out = pathlib.Path(os.environ['SRC']), pathlib.Path(os.environ['OUT'])
parts = {name: (src / '_partials' / f'{name}.html').read_text(encoding='utf-8').rstrip('\n') for name in ('head', 'header', 'footer')}
count = 0
for f in out.rglob('*'):
    if f.suffix not in ('.html', '.css', '.js'):
        continue
    t = f.read_text(encoding='utf-8')
    t = t.replace('<!-- @site-head -->', parts['head']).replace('<!-- @site-header -->', parts['header']).replace('<!-- @site-footer -->', parts['footer'])
    t = t.replace('{{BP}}', os.environ['BP']).replace('{{REPO_URL}}', os.environ['REPO_URL'])
    f.write_text(t, encoding='utf-8')
    count += f.suffix == '.html'
print(f"Built {count} page(s) into public/ (base path: '{os.environ['BP']}')")
PY
