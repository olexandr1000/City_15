// map of the front surface's vertical bend (second difference of y over z, 1 mm steps) on a grid of x and z: where creases run across
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const X = JSON.parse(process.argv[2] || '{"abd":10}'), V = VV.make(Object.assign({}, VANAT.REF, {fat:27}, X), {});
const f = p => Math.min(V.field(p, 1), V.field(p, -1));
const fy = (x, z) => { let lo = null, hi; for(let y = 140; y > -120; y -= 1) if(f([x, y, z]) < 0){ lo = y; hi = y + 1; break; } if(lo === null) return NaN; for(let i = 0; i < 20; i++){ const m = (lo + hi)/2; if(f([x, m, z]) < 0) lo = m; else hi = m; } return lo; };
const [z0, z1, dz] = (process.argv[3] || '30,80,2').split(',').map(Number), xs = (process.argv[4] || '0,5,10,15,20,25,30,35,40,45').split(',').map(Number);
console.log('z\\x  ' + xs.map(x => String(x).padStart(4)).join(''));
for(let z = z1; z >= z0; z -= dz){ const row = xs.map(x => { const a = fy(x, z - 1), b = fy(x, z), c = fy(x, z + 1); return Math.round((a + c - 2*b)*20); }); console.log(String(z).padEnd(5) + row.map(v => String(v).padStart(4)).join('')); }
