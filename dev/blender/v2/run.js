// build one woman in one pose and write the mesh for Blender
const fs = require('fs'); global.VLOFT = require('./loft.js'); const VANAT = require('./anat.js');
const [,, pre = 'out/t', poseS = '{}', who = 'ref', res = '1'] = process.argv; fs.mkdirSync('out', {recursive:true});
const pose = JSON.parse(poseS), P = who === 'ref' ? VANAT.REF : VANAT.randomWoman(+who);
let t = Date.now(); const L = VANAT.grid(+res); const t1 = Date.now() - t; t = Date.now();
const S = VANAT.stations(P, pose), K = VANAT.pockets(P, pose, L), pos = VLOFT.evaluate(L, S, null, K); const t2 = Date.now() - t;
// drop the unused vertices (inside the holes) so Blender sees a clean mesh
const map = new Int32Array(L.nv).fill(-1); let n = 0; for(let i = 0; i < L.nv; i++) if(L.used[i]) map[i] = n++;
const P2 = new Float32Array(n*3); for(let i = 0; i < L.nv; i++) if(map[i] >= 0) P2.set(pos.subarray(3*i, 3*i + 3), 3*map[i]);
const I2 = Uint32Array.from(L.idx, i => map[i]);
// colour by region for checking: skin, mucosa (inside Hart's line), pockets
const C = new Float32Array(n*3); for(let i = 0; i < L.nv; i++){ if(map[i] < 0) continue; let c = [.74, .52, .44];
  if(i < L.NR*L.NC){ const col = i % L.NC, k = L.colSeg[col], r = Math.floor(i/L.NC), st = VANAT.ST[L.rowSt[r]]; if(k <= 2 && ["fren","meat","introT","introM","introB","fourch"].includes(st)) c = [.78, .42, .42]; if(k >= 3 && k <= 7 && ["hoodU","hoodM","margin","fren","meat","introT","introM","introB","fourch"].includes(st)) c = k <= 4 ? [.8, .45, .45] : [.66, .42, .4]; }
  else c = [.72, .36, .38]; C.set(c, 3*map[i]); }
fs.writeFileSync(pre + '_pos.bin', Buffer.from(P2.buffer)); fs.writeFileSync(pre + '_idx.bin', Buffer.from(I2.buffer)); fs.writeFileSync(pre + '_col.bin', Buffer.from(C.buffer));
console.log('grid', L.NR, 'x', L.NC, 'verts', n, 'tris', I2.length/3, 'layout ms', t1, 'evaluate ms', t2);
