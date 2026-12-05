// guide lines laid on the front of the body (as thin tubes), written as points for guides.py: the groin crease where the model has it,
// and where a real woman has it (the pubic triangle about 16 cm across at its top, 13 cm tall: the creases from about 8 cm out at the
// top of the mons down to the folds beside the labia), and the hip joints' height (level with the top of the pubic bone)
const fs = require('fs'), VV = require('./vulva.js'), VANAT = require('./anat.js');
const V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(process.env.PX || '{}')), {}), f = p => Math.min(V.field(p, 1), V.field(p, -1));
const front = (x, z) => { let lo = null, hi = null; for(let y = 200; y > -150; y -= 1) if(f([x, y, z]) < 0){ lo = y; hi = y + 1; break; } if(lo === null) return null; for(let i = 0; i < 30; i++){ const m = (lo + hi)/2; if(f([x, m, z]) < 0) lo = m; else hi = m; } return lo; };
const lines = {model:[[71, 30], [63, 20], [46, 10], [28, 4]], real:[[118, 165], [100, 145], [80, 125], [68, 100], [56, 75], [47, 50], [42, 25], [40, 8]], hip:[[60, 82], [100, 82]]};
const out = {}; for(const [k, L] of Object.entries(lines)){ out[k] = []; for(const sgn of [1, -1]){ const pts = []; for(let i = 0; i < L.length - 1; i++) for(let t = 0; t < 1; t += .1){ const x = L[i][0] + (L[i + 1][0] - L[i][0])*t, z = L[i][1] + (L[i + 1][1] - L[i][1])*t, y = front(x, z); if(y !== null) pts.push([sgn*x, y + 3, z]); } out[k].push(pts); } }
fs.writeFileSync('out/guides.json', JSON.stringify(out));
