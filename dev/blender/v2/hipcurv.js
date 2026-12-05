// the front of the hip across x: the largest bend toward concave (second difference over 10 mm) between 90 and 150 mm out, by height
const VB = require('./body.js'), VA = require('./anat.js');
const B = VB.make(Object.assign({}, VA.REF, {fat:27, noMaj:1}, JSON.parse(process.argv[2] || '{}')));
const f = p => Math.min(B.sdfSide(p, 1), B.sdfSide(p, -1)); let worst = 0, out = [];
for(const z of [130, 100, 70, 40, 10]){ const ys = []; for(let x = 80; x <= 160; x += 5){ let lo = null, hi; for(let y = 150; y > -150; y -= 1) if(f([x, y, z]) < 0){ lo = y; hi = y + 1; break; } for(let i = 0; i < 30; i++){ const m = (lo + hi)/2; if(f([x, m, z]) < 0) lo = m; else hi = m; } ys.push(lo); }
  let c = 0; for(let i = 2; i < ys.length - 2; i++){ const x = 80 + 5*i; if(x < 90 || x > 150) continue; c = Math.max(c, ys[i - 2] - 2*ys[i] + ys[i + 2]); } out.push(z + ':' + c.toFixed(1)); worst = Math.max(worst, c); }
const m = B.measure(); console.log(out.join(' '), ' worst', worst.toFixed(1), ' width z120', m[120].width, 'z60', m[60].width);
