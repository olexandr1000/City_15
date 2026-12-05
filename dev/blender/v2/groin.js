// where the thigh meets the trunk on the front of the body, by height (the groin crease and its run down beside the vulva), and
// the lateral end of the crease
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(process.argv[2] || '{}')), {}), B = V.B0;
const f = p => Math.min(V.field(p, 1), V.field(p, -1));
const front = (x, z) => { if(f([x, 200, z]) < 0) return null; let lo = 200, hi = 200; for(let y = 200; y > -150; y -= 2) if(f([x, y, z]) < 0){ lo = y; hi = y + 2; break; } if(lo === 200) return null; for(let i = 0; i < 30; i++){ const m = (lo + hi)/2; if(f([x, m, z]) < 0) lo = m; else hi = m; } return lo; };
for(let z = 120; z >= -40; z -= 10){ let a = null, b = null, last = null;
  for(let x = 0; x <= 200; x += 1){ const y = front(x, z); if(y === null){ continue; } const th = B.junction([x, y, z], 1) < 0; if(th && a === null) a = x; if(!th && a !== null && b === null && x > a) b = x; last = th; }
  console.log('z', String(z).padStart(4), '  thigh on the front from x', a === null ? '  -' : String(a).padStart(3)); }
