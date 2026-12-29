#!/usr/bin/env bash
# Joins src/ into index.html, and makes a single-file copy that works offline from three.js on.
set -e
cd "$(dirname "$0")"
{ cat src/head.html src/[1-9][0-9]_*.js; printf '</script>\n</body>\n</html>\n'; } > index.html
mkdir -p dist
python3 - <<'P'
import base64, glob, json, os, re
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
page = open('index.html', encoding='utf-8').read()
page = re.sub(r'url\((assets/fonts/[^)]+)\)', lambda m: f'url(data:font/woff2;base64,{b64(m[1])})', page)
surfaces = json.dumps({os.path.basename(p): 'data:image/webp;base64,' + b64(p) for p in sorted(glob.glob('assets/*.webp'))})
extra = f'<script type="application/json" id="models">{open("models.json", encoding="utf-8").read()}</script>\n'
extra += f'<script type="application/json" id="surfaces">{surfaces}</script>\n<script type="text/plain" id="sfx">{b64("assets/motocross.ogg")}</script>\n'
tag = '<script type="importmap">'
open('dist/Full Throttle MX.html', 'w', encoding='utf-8').write(page.replace(tag, extra + tag, 1))
P
echo "Built index.html and dist/Full Throttle MX.html"
