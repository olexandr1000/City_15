const fs = require('fs'); const VBODY = require('./body.js'); const VANAT = require('./anat.js');
const [,, out = 'out/b', poseS = '{}', fat = '27'] = process.argv; const P = Object.assign({}, VANAT.REF, {fat:+fat}, process.argv[5] ? JSON.parse(process.argv[5]) : {}); const B = VBODY.make(P, JSON.parse(poseS));
const S = 2.5, x0 = -270, y0 = -230, z0 = -330, nx = 217, ny = 177, nz = 257, g = new Float32Array(nx*ny*nz);
for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++) for(let k = 0; k < nz; k++){ const p = [x0 + i*S, y0 + j*S, z0 + k*S]; g[(i*ny + j)*nz + k] = Math.min(B.sdfSide(p, 1), B.sdfSide(p, -1)); }
fs.writeFileSync(out + '_grid.bin', Buffer.from(g.buffer)); fs.writeFileSync(out + '_grid.json', JSON.stringify({S, x0, y0, z0, nx, ny, nz}));
