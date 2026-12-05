// put points back onto the skin: each point (float32 xyz) moved along the field's gradient onto the body-with-vulva surface (both sides)
// usage: node proj.js <in.bin> <out.bin> <fat> '<extra json>' [move limit, mm]
const fs = require('fs'), VV = require('./vulva.js'), VANAT = require('./anat.js');
// (lim: points that would move further are left where they are)
const [,, inp, out, fat = '27', extra = '{}', lim = '4'] = process.argv; const V = VV.make(Object.assign({}, VANAT.REF, {fat:+fat}, JSON.parse(extra)), {});
const f = p => Math.min(V.field(p, 1), V.field(p, -1)), e = .15;
const P = new Float32Array(fs.readFileSync(inp).buffer.slice(0)), n = P.length/3; let moved = 0, maxm = 0;
for(let i = 0; i < n; i++){ let q = [P[3*i], P[3*i + 1], P[3*i + 2]]; const q0 = q.slice();
  for(let it = 0; it < (+lim > 4 ? 14 : 6); it++){ const d = f(q); if(Math.abs(d) < .01) break; const g = [0, 1, 2].map(a => { const a1 = q.slice(), a0 = q.slice(); a1[a] += e; a0[a] -= e; return (f(a1) - f(a0))/(2*e); }); const gl = Math.hypot(...g) || 1;
    const step = Math.max(-3, Math.min(3, d/gl)); q = q.map((v, a) => v - g[a]/gl*step); }
  const m = Math.hypot(q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]); if(m < +lim){ P[3*i] = q[0]; P[3*i + 1] = q[1]; P[3*i + 2] = q[2]; moved += m; maxm = Math.max(maxm, m); } }
fs.writeFileSync(out, Buffer.from(P.buffer)); console.log('projected', n, 'mean move', (moved/n).toFixed(3), 'max', maxm.toFixed(2));
