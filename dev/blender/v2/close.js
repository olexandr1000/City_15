// bring the legs together on the soft tissue: the femurs turn from the rest pose's swing back to standing, the tissue follows and
// the skin makes its contacts; then it settles. Writes the nodes' positions.
// usage: node close.js <tet prefix> <out prefix> [seconds to close] [seconds to settle] [substeps per 1/60 s] ['<opt json>']
const fs = require('fs'), VSOFT = require('./soft.js');
// (frac: how far the legs come together, 1 = standing with the thighs together, 0.6 = a slightly open stance)
const [,, pre, out, tC = '1.2', tS = '0.8', sub = '12', optJ = '{}', frac = '1'] = process.argv;
const rd = (f, T) => new T(fs.readFileSync(f).buffer.slice(0)), J = JSON.parse(fs.readFileSync(pre + '_tet.json'));
const X0 = rd(pre + '_tn.bin', Float32Array), T = rd(pre + '_tt.bin', Int32Array), B = rd(pre + '_tb.bin', Int32Array), W = rd(pre + '_tw.bin', Float32Array), tis = rd(pre + '_ts.bin', Uint8Array);
const n = X0.length/3, pin = new Float32Array(n), wF = new Float32Array(n), side = new Float32Array(n); for(let i = 0; i < n; i++){ pin[i] = W[4*i]; wF[i] = W[4*i + 1]; side[i] = W[4*i + 2]; }
const S = VSOFT.make({X0, T, B, tis, pin, wF, side, hip:J.hip}, JSON.parse(optJ)), abd = J.abd*Math.PI/180, fps = 60, t0 = Date.now();
console.log('nodes', n, 'tets', T.length/4, 'skin vertices', S.BV.length, 'contact-face vertices', S.cf.reduce((a, c) => a + (c ? 1 : 0), 0), 'slivers left out', S.nSkip);
S.step(1/fps, +sub); console.log('at rest', JSON.stringify(S.stats()));
const NC = Math.round(+tC*fps), NS = Math.round(+tS*fps);
for(let f = 1; f <= NC + NS; f++){ const ph = Math.min(1, f/NC), e = ph*ph*(3 - 2*ph)*(+frac); S.setAngle(-abd*e); S.step(1/fps, +sub);
  if(f % 12 === 0 || f === NC + NS){ const st = S.stats(); console.log(`t ${(f/fps).toFixed(2)} s  closing ${(e*100).toFixed(0)}%  contacts ${st.contacts}  inverted ${st.inverted}  J ${st.minJ.toFixed(2)}..${st.maxJ.toFixed(2)}  lost ${st.hashLost}  (${((Date.now() - t0)/1000).toFixed(0)} s)`); } }
fs.writeFileSync(out + '_tx.bin', Buffer.from(Float32Array.from(S.x).buffer));
