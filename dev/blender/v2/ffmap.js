// front map of the field (one side's union, legs as given), relative to the top of the cleft, like fmap.py for meshes and scans
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const X = JSON.parse(process.argv[2] || '{"abd":0}'), V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, X), {}), h0 = +(process.argv[3] || 44);
const f = p => Math.min(V.field(p, 1), V.field(p, -1));
const fy = (x, z) => { let lo = null, hi; for(let y = 160; y > -120; y -= 1) if(f([x, y, z]) < 0){ lo = y; hi = y + 1; break; } if(lo === null) return NaN; for(let i = 0; i < 16; i++){ const m = (lo + hi)/2; if(f([x, m, z]) < 0) lo = m; else hi = m; } return lo; };
const f0 = fy(0, h0); console.log('front at the top of the cleft', f0.toFixed(1));
for(const d of [63, 51, 39, 27, 15, 9, 3, 0, -3, -9, -15]){ let row = (d >= 0 ? '+' : '') + d; row = row.padStart(4) + ' ';
  for(let a = -55; a <= 55; a += 5){ const y = fy(a, h0 + d); row += isNaN(y) ? '    .' : String(Math.round(y - f0)).padStart(5); } console.log(row); }
console.log('     ' + Array.from({length:23}, (_, i) => String(-55 + 5*i).padStart(5)).join(''));
