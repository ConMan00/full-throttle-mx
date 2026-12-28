#!/usr/bin/env bash
# Joins src/ into index.html, and makes a single-file copy to send to friends.
set -e
cd "$(dirname "$0")"
{ cat src/head.html src/[1-9][0-9]_*.js; printf '</script>\n</body>\n</html>\n'; } > index.html
mkdir -p dist
python3 - <<'P'
page = open('index.html', encoding='utf-8').read()
models = open('models.json', encoding='utf-8').read()
tag = '<script type="importmap">'
open('dist/Full Throttle MX.html', 'w', encoding='utf-8').write(page.replace(tag, '<script type="application/json" id="models">' + models + '</script>\n' + tag, 1))
P
echo "Built index.html and dist/Full Throttle MX.html"
