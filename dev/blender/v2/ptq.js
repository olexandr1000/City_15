// values of the body at a list of points (float32 xyz file), 4 per point: the thigh-trunk junction on her left and right (negative on
// the thigh's side) and the outer labium's field on her left and right (negative inside the fat pad)
// usage: node ptq.js <points.bin> <out.bin> <fat> '<extra json>'
const fs = require('fs'), VV = require('./vulva.js'), VANAT = require('./anat.js');
const [,, inp, out, fat = '27', extra = '{}'] = process.argv; const V = VV.make(Object.assign({}, VANAT.REF, {fat:+fat}, JSON.parse(extra)), {});
const P = new Float32Array(fs.readFileSync(inp).buffer.slice(0)), n = P.length/3, R = new Float32Array(4*n);
for(let i = 0; i < n; i++){ const p = [P[3*i], P[3*i + 1], P[3*i + 2]]; R[4*i] = V.B0.junction(p, 1); R[4*i + 1] = V.B0.junction(p, -1); R[4*i + 2] = Math.max(V.majField(p, 1), .4 - p[0]); R[4*i + 3] = Math.max(V.majField(p, -1), .4 + p[0]); }
fs.writeFileSync(out, Buffer.from(R.buffer));
