// height of the field's front-most surface along +y for a grid of (x, z): out float32 [nz][nx]
const fs = require('fs'), VV = require('./vulva.js'), VANAT = require('./anat.js');
const [,, out, extra = '{"abd":10}', x0 = '-45', x1 = '45', z0 = '-40', z1 = '80', st = '.5'] = process.argv;
const V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(extra)), {});
const f = process.env.BODYONLY ? (p => Math.min(V.B0.sdfSide(p, 1), V.B0.sdfSide(p, -1))) : (p => Math.min(V.field(p, 1), V.field(p, -1)));
const xs = [], zs = []; for(let x = +x0; x <= +x1 + 1e-9; x += +st) xs.push(x); for(let z = +z0; z <= +z1 + 1e-9; z += +st) zs.push(z);
const H = new Float32Array(xs.length*zs.length);
for(let j = 0; j < zs.length; j++) for(let i = 0; i < xs.length; i++){
  let y = 160, prev = f([xs[i], y, zs[j]]), hit = NaN;
  for(y = 159; y > -60; y -= 1){ const v = f([xs[i], y, zs[j]]); if(v < 0 && prev >= 0){ let a = y, b = y + 1; for(let k = 0; k < 30; k++){ const m = (a + b)/2; if(f([xs[i], m, zs[j]]) < 0) a = m; else b = m; } hit = (a + b)/2; break; } prev = v; }
  H[j*xs.length + i] = hit; }
fs.writeFileSync(out, Buffer.from(H.buffer)); console.log('grid', xs.length, zs.length);
