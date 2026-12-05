// colours for the strip mesh written by vbuild (same vertex order): bands of rows, and each station's own row in white
const fs = require('fs'), VV = require('./vulva.js'), VANAT = require('./anat.js');
const [,, pre, extra = '{"abd":10}'] = process.argv;
const V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, JSON.parse(extra)), {}), B = VV.build(V, 1), Lo = B.Lo, NC = Lo.NC;
const out = []; for(let i = 0; i < Lo.nv; i++){ if(!Lo.used[i]) continue; const r = Math.floor(i/NC);
  let c = [.6, .6, .6]; if(i < Lo.NR*NC){ c = (Math.floor(r/2) % 2) ? [.85, .45, .35] : [.45, .55, .85]; if(Lo.rowT[r] === 0) c = [1, 1, 1]; } out.push(...c); }
fs.writeFileSync(pre + '_col.bin', Buffer.from(new Float32Array(out).buffer)); console.log('colours', out.length/3);
