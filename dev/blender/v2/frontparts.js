const VV = require('./vulva.js'), VANAT = require('./anat.js');
const P = Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(process.argv[2] || '{"abd":0}')); const V = VV.make(P, {}), B0 = V.B0;
const f = p => Math.min(V.field(p, 1), V.field(p, -1));
const surf = (x, z) => { let y = 200, prev = f([x, y, z]); for(y = 199; y > -80; y -= 1){ const v = f([x, y, z]); if(v < 0 && prev >= 0){ let a = y, b = y + 1; for(let k = 0; k < 30; k++){ const m = (a + b)/2; if(f([x, m, z]) < 0) a = m; else b = m; } return (a + b)/2; } prev = v; } return NaN; };
for(const z of [108, 88, 68, 48, 28]){ let line = 'z ' + z + ':';
  for(const x of [0, 30, 60, 75, 90, 110]){ const y = surf(x, z), pr = B0.parts([x, y, z], 1); const near = Object.entries(pr).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([k, v]) => k + ' ' + v.toFixed(0)).join(','); line += '  x' + x + ' y' + y.toFixed(0) + ' (' + near + ')'; }
  console.log(line); }
