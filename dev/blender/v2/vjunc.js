// the thigh-trunk junction value at each vertex of a mesh (for both sides), for laying out the patches
const fs = require('fs'), VV = require('./vulva.js'), VANAT = require('./anat.js');
const [,, pre, fat = '27', extra = '{}'] = process.argv; const V = VV.make(Object.assign({}, VANAT.REF, {fat:+fat}, JSON.parse(extra)), {});
const P = new Float32Array(fs.readFileSync(pre + '_pos.bin').buffer.slice(0)), n = P.length/3, G = new Float32Array(2*n);
for(let i = 0; i < n; i++){ const p = [P[3*i], P[3*i + 1], P[3*i + 2]]; G[2*i] = V.B0.junction(p, 1); G[2*i + 1] = V.B0.junction(p, -1); }
fs.writeFileSync(pre + '_junc.bin', Buffer.from(G.buffer));
