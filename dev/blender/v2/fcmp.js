// the field's front map (legs as given) on the scans' grid, relative to the top of the cleft, written as JSON for fcmp.py
const VV = require('./vulva.js'), VANAT = require('./anat.js'), fs = require('fs');
const X = JSON.parse(process.argv[2] || '{"abd":0}'), V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, X), {}), out = process.argv[3] || 'out/fcmp.json';
const f = p => Math.min(V.field(p, 1), V.field(p, -1));
const fy = (x, z) => { let lo = null, hi; for(let y = 170; y > -120; y -= 1) if(f([x, y, z]) < 0){ lo = y; hi = y + 1; break; } if(lo === null) return NaN; for(let i = 0; i < 16; i++){ const m = (lo + hi)/2; if(f([x, m, z]) < 0) lo = m; else hi = m; } return lo; };
// the top of the cleft: the highest point on the midline that lies 1.2 mm behind the skin 6 mm to either side
let h0 = null; for(let z = 90; z > 0; z -= .5){ const c = fy(0, z), s = Math.min(fy(-6, z), fy(6, z)); if(s - c > 1.2 && Math.min(fy(-6, z - 3), fy(6, z - 3)) - fy(0, z - 3) > 1.2){ h0 = z; break; } }
const rows = [63, 51, 39, 27, 15, 9, 3, 0, -3, -9, -15, -21, -27], cols = []; for(let a = -55; a <= 55; a += 5) cols.push(a);
// (like a scanner, which cannot see into a closed slit: the front-most skin within 1.5 mm across)
const fw = (x, z) => { let m = -1e9; for(const dx of [-1.5, -.75, 0, .75, 1.5]){ const v = fy(x + dx, z); if(!isNaN(v)) m = Math.max(m, v); } return m < -1e8 ? NaN : m; };
const f0 = fw(0, h0), M = rows.map(d => cols.map(a => fw(a, h0 + d) - f0));
fs.writeFileSync(out, JSON.stringify({h0, f0, M})); console.log('top of the cleft at height', h0, 'front', f0.toFixed(1));
