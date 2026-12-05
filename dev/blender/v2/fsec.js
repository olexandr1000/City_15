// front contour of the open-pose field (both sides): y(x) on horizontal planes, and y(z) on sagittal planes; quick check without a mesh
// usage: node fsec.js '<extra json>' [z list] [x list]
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const X = JSON.parse(process.argv[2] || '{"abd":10}'), V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, X), {});
const f = p => Math.min(V.field(p, 1), V.field(p, -1));
const fy = (x, z) => { let lo = null, hi; for(let y = 140; y > -120; y -= 1.5) if(f([x, y, z]) < 0){ lo = y; hi = y + 1.5; break; } if(lo === null) return NaN; for(let i = 0; i < 16; i++){ const m = (lo + hi)/2; if(f([x, m, z]) < 0) lo = m; else hi = m; } return lo; };
const zs = (process.argv[3] || '80,60,40,20,0').split(',').map(Number), xs = []; for(let x = -80; x <= 80; x += 5) xs.push(x);
console.log('x    ' + xs.map(x => String(x).padStart(4)).join(''));
for(const z of zs) console.log(('z' + z).padEnd(5) + xs.map(x => { const y = fy(x, z); return isNaN(y) ? '   -' : String(Math.round(y)).padStart(4); }).join(''));
const xl = (process.argv[4] || '0,10,20,30,40').split(',').map(Number), zz = []; for(let z = -10; z <= 140; z += 10) zz.push(z);
console.log('z    ' + zz.map(z => String(z).padStart(4)).join(''));
for(const x of xl) console.log(('x' + x).padEnd(5) + zz.map(z => { const y = fy(x, z); return isNaN(y) ? '   -' : String(Math.round(y)).padStart(4); }).join(''));
