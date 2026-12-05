const VV = require('./vulva.js'), VANAT = require('./anat.js');
const V = VV.make(Object.assign({}, VANAT.REF, {fat:27, abd:10}), {}), B0 = V.B0, L = V.L;
// usage: node padprobe.js <x mm out> : down the front at that distance from the midline, the surface with and without the outer labia, and the pad's terms (needs the globalThis.__dbg hook in majField)
const x = +(process.argv[2] || 25);
const surf = (f, z) => { let y = 160, prev = f([x, y, z]); for(y = 159; y > -60; y -= 1){ const v = f([x, y, z]); if(v < 0 && prev >= 0){ let a = y, b = y + 1; for(let k = 0; k < 40; k++){ const m = (a + b)/2; if(f([x, m, z]) < 0) a = m; else b = m; } return (a + b)/2; } prev = v; } return NaN; };
console.log('sAC', L.sAC, 'sF', L.sF);
for(let z = 50; z <= 70.01; z += 1){
  const y = surf(p => V.field(p, 1), z), yb = surf(p => B0.sdfSide(p, 1), z), p = [x, y, z], c = V.path.coords(p);
  globalThis.__dbg = {}; const dm = V.majField(p, 1); const D = globalThis.__dbg; globalThis.__dbg = undefined;
  console.log(z, 'y', y.toFixed(2), 'body', yb.toFixed(2), 'lift', (y - yb).toFixed(2), 'dm', dm.toFixed(2), c ? 's ' + c.s.toFixed(1) + ' u ' + c.u.toFixed(1) + ' h ' + c.h.toFixed(1) + ' env ' + V.padEnv(c.s).toFixed(2) : '', D.H !== undefined ? 'H ' + D.H.toFixed(1) + ' W ' + D.W.toFixed(1) + ' t ' + D.t.toFixed(2) + ' fl ' + D.fl.toFixed(2) + ' hp ' + D.hp.toFixed(2) : '');
}
