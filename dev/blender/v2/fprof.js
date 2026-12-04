// fine posterior profile with slope, to find inflections
const VBODY = require('./body.js'), VANAT = require('./anat.js'); const fat = +(process.argv[2] || 27); const extra = process.argv[3] ? JSON.parse(process.argv[3]) : {};
const B = VBODY.make(Object.assign({}, VANAT.REF, {fat}, extra)); let prev = null, out = [];
for(let z = 200; z >= 20; z -= 10){ let best = 0, bx = 0;
  for(let x = 0; x <= 150; x += 2){ let lo = 0, hi = 300; for(let i = 0; i < 26; i++){ const m = (lo + hi)/2; if(B.sdfSide([x, -m, z], 1) < 0) lo = m; else hi = m; } if(lo > best){ best = lo; bx = x; } }
  out.push(`${z}:${(-best).toFixed(1)}@${bx}` + (prev !== null ? `(${(best - prev).toFixed(1)})` : '')); prev = best; }
console.log(out.join(' '));
