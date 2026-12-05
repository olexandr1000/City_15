const VV = require('./vulva.js'), VANAT = require('./anat.js');
const P = Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(process.argv[2] || '{"abd":0}')); const V = VV.make(P, {}), B0 = V.B0;
const f = p => Math.min(V.field(p, 1), V.field(p, -1));
for(const [x, z] of [[0, 96], [20, 96], [35, 96], [45, 96], [55, 96], [35, 84], [45, 84], [35, 72], [45, 72], [55, 72]]){
  let y = 160, prev = f([x, y, z]), hit = NaN; for(y = 159; y > -60; y -= 1){ const v = f([x, y, z]); if(v < 0 && prev >= 0){ let a = y, b = y + 1; for(let k = 0; k < 40; k++){ const m = (a + b)/2; if(f([x, m, z]) < 0) a = m; else b = m; } hit = (a + b)/2; break; } prev = v; }
  const pr = B0.parts([x, hit, z], 1); console.log('x', x, 'z', z, 'y', hit.toFixed(1), Object.entries(pr).map(([k, v]) => k + ' ' + (+v).toFixed(1)).join('  '));
}
