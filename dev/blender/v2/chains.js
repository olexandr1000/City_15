// the 19 points of each station's chain (her left side): distance along the surface from point 0, and how far out (u)
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(process.env.PX || '{"abd":10}')), {});
const [lo, hi] = (process.argv[2] || '50,80').split(',').map(Number);
for(const st of VV.stationList(V.L)){ if(st.s < lo || st.s > hi) continue; const C = VV.chain(V, st, 1); let a = 0; const arc = [0];
  for(let k = 1; k < C.length; k++){ a += Math.hypot(C[k][0] - C[k - 1][0], C[k][1] - C[k - 1][1], C[k][2] - C[k - 1][2]); arc.push(a); }
  console.log(st.s.toFixed(1).padStart(6), st.kind.padEnd(6), 'arc', arc.map(v => v.toFixed(1)).join(' ')); }
