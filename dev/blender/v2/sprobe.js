// along constant u (distance across) through the commissure: the skin's height out of the path (h), the floor under the pad, the pad
// alone, and the bend of each in s
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const X = JSON.parse(process.argv[2] || '{"abd":10}'), V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, X), {});
const u = +(process.argv[3] || 20), sd = -1, [sa, sb] = (process.argv[4] || '52,84').split(',').map(Number);
const at = (s, h) => { const f = V.path.frame(s); return [sd*u, f.M[1] + h*f.n[1], f.M[2] + h*f.n[2]]; };
const surf = (fn, s) => { let lo = null, hi; for(let h = 60; h > -40; h -= .5) if(fn(at(s, h)) < 0){ lo = h; hi = h + .5; break; } if(lo === null) return NaN; for(let i = 0; i < 20; i++){ const m = (lo + hi)/2; if(fn(at(s, m)) < 0) lo = m; else hi = m; } return lo; };
const F = p => Math.min(V.field(p, 1), V.field(p, -1)), M = p => V.majField(p, sd), Bd = p => V.B0.sdfSide(p, sd, false, undefined);
const rows = []; for(let s = sa; s <= sb; s += 1) rows.push([s, surf(F, s), surf(M, s), surf(Bd, s), V.floorH(s, u)]);
console.log('s     all   bend  | pad   bend  | body  bend | floor');
rows.forEach((r, i) => { const b = k => i && i < rows.length - 1 ? ((rows[i - 1][k] + rows[i + 1][k] - 2*r[k])*10).toFixed(0).padStart(5) : '    .';
  console.log(String(r[0]).padEnd(5) + r[1].toFixed(1).padStart(6) + b(1) + '  |' + r[2].toFixed(1).padStart(6) + b(2) + '  |' + r[3].toFixed(1).padStart(6) + b(3) + ' |' + r[4].toFixed(1).padStart(6)); });
