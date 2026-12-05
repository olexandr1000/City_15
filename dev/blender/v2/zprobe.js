// usage: node zprobe.js <x> '<json>' : up the front at x, the surface with the outer labia, the body alone, and the pad's envelope
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const x = +(process.argv[2] || 5), P = Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(process.argv[3] || '{"abd":0}'));
const V = VV.make(P, {}), B0 = V.B0, L = V.L;
const surf = (f, z) => { let y = 160, prev = f([x, y, z]); for(y = 159; y > -60; y -= 1){ const v = f([x, y, z]); if(v < 0 && prev >= 0){ let a = y, b = y + 1; for(let k = 0; k < 40; k++){ const m = (a + b)/2; if(f([x, m, z]) < 0) a = m; else b = m; } return (a + b)/2; } prev = v; } return NaN; };
let pf = null, pb = null;
for(let z = +(process.env.Z0 || 36); z <= +(process.env.Z1 || 76); z += 2){ const yf = surf(p => V.field(p, 1), z), yb = surf(p => B0.sdfSide(p, 1), z), c = V.path.coords([x, yf, z]);
  console.log(z, 'field', yf.toFixed(2), pf === null ? '' : 'slope ' + ((yf - pf)/2).toFixed(2), ' body', yb.toFixed(2), pb === null ? '' : 'slope ' + ((yb - pb)/2).toFixed(2), c ? ' s ' + c.s.toFixed(1) + ' env ' + V.padEnv(c.s).toFixed(2) + ' u ' + c.u.toFixed(1) + ' h ' + c.h.toFixed(1) : ''); pf = yf; pb = yb; }
console.log('sAC', L.sAC);
