// fine sagittal front profiles of the open-pose field: y(z) at 2 mm steps for a few x; with the second difference (bend)
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const X = JSON.parse(process.argv[2] || '{"abd":10}'), V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, X), {});
const f = p => Math.min(V.field(p, 1), V.field(p, -1));
const fy = (x, z) => { let lo = null, hi; for(let y = 140; y > -120; y -= 1) if(f([x, y, z]) < 0){ lo = y; hi = y + 1; break; } if(lo === null) return NaN; for(let i = 0; i < 18; i++){ const m = (lo + hi)/2; if(f([x, m, z]) < 0) lo = m; else hi = m; } return lo; };
const [z0, z1] = (process.argv[4] || '36,90').split(',').map(Number);
for(const x of (process.argv[3] || '20,30,40').split(',').map(Number)){ const ys = []; for(let z = z0; z <= z1; z += 2) ys.push(fy(x, z));
  console.log('x' + x + ' y : ' + ys.map(v => v.toFixed(0).padStart(3)).join(''));
  console.log('   bend: ' + ys.map((v, i) => i && i < ys.length - 1 ? ((ys[i - 1] + ys[i + 1] - 2*v)*10).toFixed(0).padStart(3) : '  .').join('')); }
console.log('z      : ' + Array.from({length:(z1 - z0)/2 + 1}, (_, i) => String(z0 + 2*i).padStart(3)).join(''));
