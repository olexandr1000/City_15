// Screenshots of the 3D viewer on a phone viewport, and a touch-drag check. Serve dev/out/viewer3d first (after build.sh):
//   (cd dev/out/viewer3d && python3 -m http.server 8767 &)
//   THREE_DIR=<an unpacked three@0.147.0 package: npm pack three@0.147.0 && tar xf three-0.147.0.tgz> node dev/blender/viewer3d/shots.js [front,v:close,s:aroused,s:parted,v:inside,new,adj] [touch]
// Software WebGL here runs well under one frame a second, so each shot takes a minute or two. Shots go to dev/out/viewer3d_shots/.
const {chromium, devices} = require('playwright'), path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, '../../out/viewer3d_shots'), TD = process.env.THREE_DIR, URL0 = process.env.URL || 'http://localhost:8767/index.html';
(async () => { fs.mkdirSync(OUT, {recursive:true}); const b = await chromium.launch({args:['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await (await b.newContext({...devices['iPhone 13']})).newPage(), errs = [];
  if(TD) await p.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**', r => r.fulfill({path:path.join(TD, new URL(r.request().url()).pathname.replace('/npm/three@0.147.0', '')), contentType:'application/javascript'}));
  await p.route('https://fonts.googleapis.com/**', r => r.abort()); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL0 + '?pr=1.5'); await p.waitForFunction(() => document.querySelector('#busy').hidden || !document.querySelector('#err').hidden, null, {timeout:180000, polling:500}); await p.waitForTimeout(2000);
  const click = sel => p.evaluate(s => document.querySelector(s).click(), sel);
  for(const s of (process.argv[2] || 'front').split(',')){ const [k, v] = s.split(':');
    if(k === 'v') await click(`[data-v="${v}"]`); else if(k === 's') await click(`[data-s="${v}"]`); else if(k === 'new') await click('#new'); else if(k === 'adj') await click('#ta');
    await p.waitForTimeout(k === 's' ? 3500 : 1500); await p.waitForFunction(() => document.querySelector('#busy').hidden, null, {timeout:120000, polling:300});
    await p.screenshot({path:path.join(OUT, s.replace(/:/g, '_') + '.png'), timeout:120000}); console.log('shot', s); }
  if(process.argv[3] === 'touch'){ await click('[data-v="close"]'); await p.waitForTimeout(2000); await click('#tt'); const vp = p.viewportSize(), x = vp.width*.56, y = vp.height*.5;
    await p.mouse.move(x, y); await p.mouse.down(); for(let i = 1; i <= 6; i++){ await p.mouse.move(x + 20*i, y); await p.waitForTimeout(150); } await p.waitForTimeout(1500);
    const during = await p.evaluate(() => ({...window.__v3d.chv})); await p.mouse.up(); await p.waitForTimeout(3000); const after = await p.evaluate(() => ({...window.__v3d.chv}));
    console.log('touch: during', JSON.stringify(during), 'after', JSON.stringify(after)); }
  console.log(errs.length ? 'PAGE ERRORS ' + JSON.stringify(errs) : 'no page errors'); await b.close(); })();
