// one thigh's girth (its own surface; where it meets the other thigh the contact face counts), and the buttocks' girth
const VV = require('./vulva.js'), VANAT = require('./anat.js');
const fat = +(process.argv[2] || 27), V = VV.make(Object.assign({}, VANAT.REF, {fat}), {});
function girth(f, z, cx, cy){ const pts = []; for(let k = 0; k < 360; k++){ const a = k*Math.PI/180, d = [Math.cos(a), Math.sin(a)]; if(f([cx, cy, z]) >= 0) return null; let lo = 0, hi = 400;
  for(let i = 0; i < 40; i++){ const m = (lo + hi)/2; if(f([cx + d[0]*m, cy + d[1]*m, z]) < 0) lo = m; else hi = m; } pts.push([cx + d[0]*lo, cy + d[1]*lo]); }
  let per = 0; for(let i = 0; i < 360; i++){ const a = pts[i], b = pts[(i + 1) % 360]; per += Math.hypot(b[0] - a[0], b[1] - a[1]); } return {per, minx:Math.min(...pts.map(p => p[0]))}; }
const fL = p => V.field(p, 1), fU = p => Math.min(V.field(p, 1), V.field(p, -1));
for(const z of [-40, -70, -110, -180, -250]){ const g = girth(fL, z, 85, -20); console.log('thigh z' + z, g ? `girth ${(g.per/10).toFixed(1)} cm, inner face ${g.minx.toFixed(0)} mm off the midline` : 'n/a'); }
let best = 0, bz = 0; for(let z = -20; z <= 120; z += 10){ const g = girth(fU, z, 0, -40); if(g && g.per > best){ best = g.per; bz = z; } } console.log('buttock/hip girth (largest, z -20..120)', (best/10).toFixed(1), 'cm at z', bz);
