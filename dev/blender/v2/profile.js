// the back's profile: the most posterior point of the body at each height (and its X), against a reference curve
const VBODY = require('./body.js'), VANAT = require('./anat.js'); const fat = +(process.argv[2] || 27); const B = VBODY.make(Object.assign({}, VANAT.REF, {fat}));
const ref = {270:-114, 230:-112, 200:-124, 180:-134, 150:-150, 120:-163, 100:-170, 80:-175, 60:-178, 40:-179, 30:-178, 15:-173, 0:-162, '-10':-152, '-20':-142, '-30':-134, '-45':-131, '-60':-130, '-120':-126};
for(const z of [280, 250, 230, 210, 200, 180, 150, 120, 100, 80, 60, 40, 30, 15, 0, -10, -20, -30, -35, -45, -60, -90, -120]){ let best = 0, bx = 0;
  for(let x = 0; x <= 150; x += 4){ let lo = 0, hi = 300; for(let i = 0; i < 26; i++){ const m = (lo + hi)/2; if(B.sdfSide([x, -m, z], 1) < 0) lo = m; else hi = m; } if(lo > best){ best = lo; bx = x; } }
  console.log(String(z).padStart(5), 'back', (-best).toFixed(0).padStart(5), 'at x', String(bx).padStart(3), ref[z] !== undefined ? 'ref ' + ref[z] : ''); }

// the natal cleft: how far apart the buttocks' inner surfaces are, behind the anus, at each height (contact = 0.8)
for(const z of [60, 40, 20, 10, 0, -10, -20]){ let mn = 999; for(let y = -175; y <= -70; y += 3){ let x = .4; for(; x < 80; x += .4) if(B.sdfSide([x, y, z], 1) < 0) break; if(x < mn) mn = x; } console.log('cleft z', z, 'gap', (2*mn).toFixed(1)); }
