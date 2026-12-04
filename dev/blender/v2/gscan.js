// walk across a seam on the surface and report the change of normal between steps for the total field and for each mass's field
const VBODY = require('./body.js'), VANAT = require('./anat.js'); const B = VBODY.make(Object.assign({}, VANAT.REF, {fat:+(process.argv[2] || 27)}));
const a = JSON.parse(process.argv[3]), b = JSON.parse(process.argv[4]), N = 40, e = .25;
const gradOf = (f, p) => { const g = [0, 0, 0]; for(let k = 0; k < 3; k++){ const q = [...p], r = [...p]; q[k] += e; r[k] -= e; g[k] = (f(q) - f(r))/(2*e); } const l = Math.hypot(...g) || 1; return g.map(v => v/l); };
const s = a[0] >= 0 ? 1 : -1, fs = {total:p => B.sdfSide(p, s)}; for(const k of Object.keys(B.parts(a, s))) fs[k] = p => B.parts(p, s)[k];
let prev = {}; const rows = [];
for(let i = 0; i <= N; i++){ const t = i/N, p0 = a.map((v, k) => v + (b[k] - v)*t), p = B.project(p0, s, 20); const row = ['(' + p.map(v => v.toFixed(0)).join(',') + ')'];
  for(const k in fs){ const g = gradOf(fs[k], p); if(prev[k]){ const ang = Math.acos(Math.min(1, g[0]*prev[k][0] + g[1]*prev[k][1] + g[2]*prev[k][2]))*180/Math.PI; row.push(k + ':' + ang.toFixed(2)); } prev[k] = g; } rows.push(row.join(' ')); }
console.log(rows.join('\n'));
