// build the strip for a woman and write it as a mesh (pos/idx) for render.py
const VV = require('./vulva.js'), VANAT = require('./anat.js'), fs = require('fs');
const [,, pre = 'out/v', fat = '27', extra = '{}', res = '1'] = process.argv;
const P = Object.assign({}, VANAT.REF, {fat:+fat}, JSON.parse(extra)); let t = Date.now();
const V = VV.make(P, {}); const B = VV.build(V, +res, VANAT.REF); console.log('built', Date.now() - t, 'ms', 'verts', B.Lo.nv, 'tris', B.Lo.idx.length/3, 'stations', B.ST.length, 'rows', B.rows.reduce((a, b) => a + b, 0));
// keep only the used vertices
const used = B.Lo.used, map = new Int32Array(B.Lo.nv).fill(-1); let n = 0; for(let i = 0; i < B.Lo.nv; i++) if(used[i]) map[i] = n++;
const P2 = new Float32Array(n*3); for(let i = 0; i < B.Lo.nv; i++) if(map[i] >= 0) P2.set(B.pos.subarray(3*i, 3*i + 3), 3*map[i]);
const I2 = Uint32Array.from(B.Lo.idx, i => map[i]);
fs.writeFileSync(pre + '_pos.bin', Buffer.from(P2.buffer)); fs.writeFileSync(pre + '_idx.bin', Buffer.from(I2.buffer));
// the outer boundary of the grid (one closed loop) and each grid vertex's distance in steps from it
const NR = B.Lo.NR, NC = B.Lo.NC, loop = []; for(let c = 0; c < NC; c++) loop.push(c); for(let r = 1; r < NR; r++) loop.push(r*NC + NC - 1); for(let c = NC - 2; c >= 0; c--) loop.push((NR - 1)*NC + c); for(let r = NR - 2; r >= 1; r--) loop.push(r*NC);
const inner = new Int32Array(n).fill(-1); for(let r = 0; r < NR; r++) for(let c = 0; c < NC; c++){ const v = r*NC + c; if(map[v] >= 0) inner[map[v]] = Math.min(r, NR - 1 - r, c, NC - 1 - c); }
const edge = c => Array.from({length:NR}, (_, r) => map[r*NC + c]), rowS = Array.from({length:NR}, (_, r) => { const j = B.Lo.rowSt[r], t = B.Lo.rowT[r]; return B.ST[j].s + (B.ST[Math.min(j + 1, B.ST.length - 1)].s - B.ST[j].s)*t; });
fs.writeFileSync(pre + '_info.json', JSON.stringify({L:V.L, ST:B.ST, rows:B.rows, cols:B.cols, NC, NR, loop:loop.map(v => map[v]), inner:Array.from(inner),
  edgeNeg:edge(0), edgePos:edge(NC - 1), top:Array.from({length:NC}, (_, c) => map[c]), bottom:Array.from({length:NC}, (_, c) => map[(NR - 1)*NC + c]), rowS}));
