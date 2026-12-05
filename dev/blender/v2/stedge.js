// usage: node stedge.js '<json>' : each station's kind, s, height of its midline point and how far out its edge reaches (right side)
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const P = Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(process.argv[2] || '{"abd":10}')); const V = VV.make(P, {});
const B = VV.build(V, 1);
for(const st of B.stations || []){ const e = st.R[st.R.length - 1], fr = V.path.frame(st.s); console.log(st.name.padEnd(8), (B.ST.find(q => q.s === st.s) || {}).kind, 's', st.s.toFixed(1).padStart(6), 'z', fr.M[2].toFixed(1), 'edge u', Math.abs(e[0]).toFixed(1)); }
console.log(Object.keys(B));
