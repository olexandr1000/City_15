# download We Are Beautiful scans (CC0) from Wikimedia Commons one at a time, waiting out rate limits (Retry-After)
import hashlib, urllib.parse, urllib.request, urllib.error, time, sys, re, html, os, json
UA = {'User-Agent': 'scan-fetch/0.1 (one-off download of a few CC0 scans; python-urllib)'}
def fetch(url, out=None):
    for k in range(6):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300); data = r.read()
            if out: open(out, 'wb').write(data)
            return data
        except urllib.error.HTTPError as e:
            # (refused: stop altogether rather than ask again; asking again may only keep the block in place)
            print('  ', e.code, 'refused (retry-after %s): stopping' % e.headers.get('retry-after'), flush=True); sys.exit(2)
        except Exception as e:
            print('  error', e, flush=True); time.sleep(60)
    return None
meta = json.load(open('meta.json')) if os.path.exists('meta.json') else {}
print('start: waiting out the current block', flush=True); time.sleep(int(sys.argv[1]))
for code in sys.argv[2:]:
    name = f'We_Are_Beautiful_–_{code}_–_surface.stl'; h = hashlib.md5(name.encode()).hexdigest(); out = f'{code}.stl'
    if code not in meta:
        page = fetch('https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(name))
        if page:
            t = re.sub(r'<[^>]+>', ' ', page.decode('utf-8', 'ignore')); t = html.unescape(re.sub(r'\s+', ' ', t)); i = t.find('3D model information')
            meta[code] = t[i:i + 330] if i >= 0 else ''; json.dump(meta, open('meta.json', 'w'), indent=1)
        time.sleep(20)
    print(code, '|', meta.get(code, '')[:300], flush=True)
    if 'sex female' not in meta.get(code, ''): print('   not a woman or no description: skipped', flush=True); continue
    if not os.path.exists(out):
        d = fetch(f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/' + urllib.parse.quote(name), out)
        print('   stl', None if d is None else len(d), flush=True); time.sleep(150)
print('done', flush=True)
