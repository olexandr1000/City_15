// colour each vertex of a meshed body by the mass closest to it (to find which blend makes a seam)
const fs = require('fs'), VBODY = require('./body.js'), VANAT = require('./anat.js');
const [,, pre, fat, extra] = process.argv; const B = VBODY.make(Object.assign({}, VANAT.REF, {fat:+fat}, extra ? JSON.parse(extra) : {}));
const P = new Float32Array(fs.readFileSync(pre + '_pos.bin').buffer.slice(0)), n = P.length/3, C = new Float32Array(n*3);
const pal = {waist:[.5,.5,.5], pelvis:[.8,.8,.3], sac:[.3,.8,.8], ubS:[.9,.3,.3], hip:[.3,.3,.9], butt:[.9,.7,.6], sad:[.3,.9,.3], thigh:[.7,.4,.9]};
const cnt = {};
for(let i = 0; i < n; i++){ const p = [P[3*i], P[3*i + 1], P[3*i + 2]], s = p[0] >= 0 ? 1 : -1, c = B.parts(p, s); let bk = null, bv = 1e9; for(const k in c) if(c[k] < bv){ bv = c[k]; bk = k; }
  const col = pal[bk] || [1, 1, 1]; C.set(col, 3*i); cnt[bk] = (cnt[bk] || 0) + 1; }
fs.writeFileSync(pre + '_col.bin', Buffer.from(C.buffer)); console.log(cnt);
