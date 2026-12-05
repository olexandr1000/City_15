// the body with the outer labia (the field the strip lies on), sampled on a grid for marching cubes
const fs = require('fs'), VV = require('./vulva.js'), VANAT = require('./anat.js');
const [,, out = 'out/vb', fat = '27', extra = '{}', step = '2.5', side = '0'] = process.argv; const P = Object.assign({}, VANAT.REF, {fat:+fat}, JSON.parse(extra)), V = VV.make(P, {});
const S = +step, x0 = -270, y0 = -230, z0 = -330, nx = Math.round(542/S) + 1, ny = Math.round(442/S) + 1, nz = Math.round(642/S) + 1, g = new Float32Array(nx*ny*nz);
for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++) for(let k = 0; k < nz; k++){ const p = [x0 + i*S, y0 + j*S, z0 + k*S]; g[(i*ny + j)*nz + k] = +side ? V.field(p, +side, 1) : Math.min(V.field(p, 1), V.field(p, -1)); }
fs.writeFileSync(out + '_grid.bin', Buffer.from(g.buffer)); fs.writeFileSync(out + '_grid.json', JSON.stringify({S, x0, y0, z0, nx, ny, nz}));
