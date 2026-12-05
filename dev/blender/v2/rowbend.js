// where the strip mesh bends sharply from row to row (a line across the skin): for each row, the normal component of the second
// difference down the columns, over the columns whose points lie in an x window; prints the rows with the strongest bend
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const X = JSON.parse(process.argv[2] || '{"abd":10}'), [xa, xb] = (process.argv[3] || '8,32').split(',').map(Number);
const V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, X), {}), B = VV.build(V, 1), Lo = B.Lo, P = B.pos, NC = Lo.NC;
const g = (v, k) => P[3*v + k], rows = [];
for(let r = 1; r < Lo.NR - 1; r++){ let acc = [], ss = 0;
  for(let c = 1; c < NC - 1; c++){ const v = r*NC + c, a = v - NC, b = v + NC; if(!Lo.used[v] || !Lo.used[a] || !Lo.used[b]) continue; const x = Math.abs(g(v, 0)); if(x < xa || x > xb) continue;
    const d2 = [0, 1, 2].map(k => g(a, k) + g(b, k) - 2*g(v, k)), t1 = [0, 1, 2].map(k => g(b, k) - g(a, k)), t2 = [0, 1, 2].map(k => g(v + 1, k) - g(v - 1, k));
    const n = [t1[1]*t2[2] - t1[2]*t2[1], t1[2]*t2[0] - t1[0]*t2[2], t1[0]*t2[1] - t1[1]*t2[0]], nl = Math.hypot(...n) || 1, h = Math.hypot(...t1)/2 || 1;
    acc.push((d2[0]*n[0] + d2[1]*n[1] + d2[2]*n[2])/nl/(h*h)); }
  if(acc.length < 4) continue; acc.sort((p, q) => p - q); const med = acc[acc.length >> 1], j = Lo.rowSt[r];
  rows.push({r, s:(B.ST[j].s + (B.ST[Math.min(j + 1, B.ST.length - 1)].s - B.ST[j].s)*Lo.rowT[r]).toFixed(1), st:B.ST[j].name, med:+med.toFixed(3), z:g(r*NC + (NC >> 1) + 12, 2).toFixed(1)}); }
const top = rows.slice().sort((p, q) => Math.abs(q.med) - Math.abs(p.med)).slice(0, +(process.argv[4] || 14));
for(const o of top.sort((p, q) => p.r - q.r)) console.log(JSON.stringify(o));
