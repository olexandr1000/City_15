// the thigh-trunk junction value at each vertex of a mesh (for both sides), for laying out the patches
const fs = require('fs'), VV = require('./vulva.js'), VANAT = require('./anat.js');
const [,, pre, fat = '27', extra = '{}'] = process.argv; const V = VV.make(Object.assign({}, VANAT.REF, {fat:+fat}, JSON.parse(extra)), {});
const P = new Float32Array(fs.readFileSync(pre + '_pos.bin').buffer.slice(0)), n = P.length/3, G = new Float32Array(2*n);
// (for laying out the mesh's patches the line where the thigh's swept body meets the trunk without the groin's own shaping (the front of
// the thigh's root and the trunk ending at the groin crease): the crease itself is in the shape, the trunk's mesh carries it, and a patch
// edge along it would run beside the vulva in a thin band that folds. The solver's bone weights use the real junction.)
const VBODY = require('./body.js'), BL = VBODY.make(Object.assign({}, V.P, {noMaj:1, groin:0, fem:0}));
for(let i = 0; i < n; i++){ const p = [P[3*i], P[3*i + 1], P[3*i + 2]]; G[2*i] = BL.junction(p, 1); G[2*i + 1] = BL.junction(p, -1); }
fs.writeFileSync(pre + '_junc.bin', Buffer.from(G.buffer));
