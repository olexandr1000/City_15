const VV = require('./vulva.js'), VANAT = require('./anat.js'), VSECT = require('./section.js'), fs = require('fs');
const V = VV.make(Object.assign({}, VANAT.REF, {fat:+(process.argv[2] || 27)}), {}); const list = JSON.parse(process.argv[3]); const out = {};
for(const s of list){ const fr = V.path.frame(s); const C = VSECT.half(V.field, fr.M, fr.n, 1, {Lmax:+(process.argv[4] || 170), step:.3});
  out['s' + s + ' n=(' + fr.n[1].toFixed(2) + ',' + fr.n[2].toFixed(2) + ')'] = {G:C.map(q => [+q.u.toFixed(2), +q.h.toFixed(2)])}; }
fs.writeFileSync('out/vsecs2.json', JSON.stringify(out));
