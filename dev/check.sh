#!/bin/bash
# Syntax check: pulls the page's main <script> out and runs node --check on it. Run after every edit.
cd "$(dirname "$0")/.." || exit 1
mkdir -p dev/out
python3 - <<'PY'
import re
H = open('overwatch.html', encoding='utf-8').read()
sc = max(re.findall(r'<script>(.*?)</script>', H, flags=re.S), key=len)
open('dev/out/check.js', 'w', encoding='utf-8').write(sc)
PY
node --check dev/out/check.js && echo SYNTAX_OK
