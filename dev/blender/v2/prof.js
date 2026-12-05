// the front surface (largest y) along vertical lines at given x, through the top of the vulva: depth and its bend per mm
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(process.env.PX || '{"abd":10}')), {});
const f = process.env.B0 ? (p => Math.min(V.B0.sdfSide(p, 1), V.B0.sdfSide(p, -1))) : (p => Math.min(V.field(p, 1), V.field(p, -1)));
console.log('L', JSON.stringify({sAC:V.L.sAC.toFixed(1), y:V.path.frame(V.L.sAC).M[1].toFixed(1), z:V.path.frame(V.L.sAC).M[2].toFixed(1)}));
for(const x of (process.argv[2] || '6,15,25').split(',').map(Number)){ const ys = [];
  for(let z = 20; z <= 90; z += 2){ let lo = -20, hi = 140; for(let i = 0; i < 40; i++){ const m = (lo + hi)/2; if(f([x, m, z]) < 0) lo = m; else hi = m; } ys.push([z, lo]); }
  console.log('x', x); let out = ''; for(let i = 1; i < ys.length - 1; i++){ const d2 = ys[i + 1][1] - 2*ys[i][1] + ys[i - 1][1]; out += `z${ys[i][0]}:${ys[i][1].toFixed(1)}(${d2.toFixed(2)}) `; } console.log(out); }
