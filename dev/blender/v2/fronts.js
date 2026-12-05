// how far forward the trunk alone and the thigh alone reach, on a grid of (x across, z up): where the thigh is the outer surface
const VB = require('./body.js'), VA = require('./anat.js');
const B = VB.make(Object.assign({}, VA.REF, {fat:27, noMaj:1}, JSON.parse(process.argv[2] || '{}')));
const fy = f => { let lo = null, hi; for(let y = 200; y > -200; y -= 2) if(f(y) < 0){ lo = y; hi = y + 2; break; } if(lo === null) return NaN; for(let i = 0; i < 24; i++){ const m = (lo + hi)/2; if(f(m) < 0) lo = m; else hi = m; } return lo; };
const xs = [30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 140]; console.log('trunk front y / thigh front y   (x across: ' + xs.join(' ') + ')');
for(let z = 180; z >= -20; z -= 20){ let row = 'z' + String(z).padStart(4) + ' '; for(const x of xs){ const t = fy(y => B.sdfSide([x, y, z], 1, true)), h = fy(y => B.thighD([x, y, z], 1)); row += (isNaN(t) ? '  -' : String(Math.round(t)).padStart(3)) + '/' + (isNaN(h) ? '-  ' : String(Math.round(h)).padEnd(3)) + ' '; } console.log(row); }
