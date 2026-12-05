// how far the strip's vertices are off the field's surface, by station row, in a window
const fs = require('fs'), VV = require('./vulva.js'), VANAT = require('./anat.js');
const [,, pre, extra = '{"abd":10}', s0 = '40', s1 = '110'] = process.argv;
const V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(extra)), {}), f = p => Math.min(V.field(p, 1), V.field(p, -1));
const info = JSON.parse(fs.readFileSync(pre + '_info.json')), P = new Float32Array(fs.readFileSync(pre + '_pos.bin').buffer.slice(0)), NC = info.NC;
for(let r = 0; r < info.NR; r++){ const s = info.rowS[r]; if(s < +s0 || s > +s1) continue; let mx = 0, at = -1, sum = 0;
  for(let c = 0; c < NC; c++){ const i = r*NC + c, p = [P[3*i], P[3*i + 1], P[3*i + 2]]; if(Math.abs(p[0]) < .6) continue; const d = f(p); sum += Math.abs(d); if(Math.abs(d) > Math.abs(mx)){ mx = d; at = c; } }
  console.log('row', r, 's', s.toFixed(1), 'mean |d|', (sum/NC).toFixed(2), 'worst', mx.toFixed(2), 'col', at, at >= 0 ? `at (${P[3*(r*NC + at)].toFixed(1)}, ${P[3*(r*NC + at) + 1].toFixed(1)}, ${P[3*(r*NC + at) + 2].toFixed(1)})` : ''); }
