// the front of the hip across x at a few heights, for a given thigh-front mass: depth and the worst dip (a groove) along it
const VB = require('./body.js'), VA = require('./anat.js');
const B = VB.make(Object.assign({}, VA.REF, {fat:27, noMaj:1}, JSON.parse(process.argv[2] || '{}')));
const f = p => Math.min(B.sdfSide(p, 1), B.sdfSide(p, -1)); let worst = 0;
for(const z of [130, 100, 70, 40, 10]){ const ys = []; for(let x = 60; x <= 160; x += 5){ let lo = null, hi; for(let y = 150; y > -150; y -= 1) if(f([x, y, z]) < 0){ lo = y; hi = y + 1; break; } for(let i = 0; i < 30; i++){ const m = (lo + hi)/2; if(f([x, m, z]) < 0) lo = m; else hi = m; } ys.push(lo); }
  // a dip: a point lower than the straight line between its neighbours 10 mm either side
  let dip = 0, at = 0; for(let i = 2; i < ys.length - 2; i++){ const d = (ys[i - 2] + ys[i + 2])/2 - ys[i]; if(d > dip){ dip = d; at = 60 + 5*i; } } worst = Math.max(worst, dip);
  console.log('z', String(z).padStart(4), ys.map(v => v.toFixed(0)).join(' '), ' dip', dip.toFixed(1), 'at x', at); }
console.log('worst dip', worst.toFixed(1));
