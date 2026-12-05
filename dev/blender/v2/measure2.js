// proportions check: the body around the pelvis and the vulva, in the reference woman (or a build given on the command line)
const VV = require('./vulva.js'), VANAT = require('./anat.js'), VSECT = require('./section.js');
const fat = +(process.argv[2] || 27), P = Object.assign({}, VANAT.REF, {fat}), V = VV.make(P, {}), L = V.L;
const F = p => Math.min(V.field(p, 1), V.field(p, -1));
// a horizontal section: rays from a centre, the outline and its perimeter
function section(z, cx, cy, half){ const pts = [];
  for(let k = 0; k < 360; k++){ const a = k*Math.PI/180, d = [Math.cos(a), Math.sin(a)]; if(half && d[0]*half < -1e-9) continue; let lo = 0, hi = 400, inside = F([cx, cy, z]) < 0; if(!inside) return null;
    for(let i = 0; i < 40; i++){ const m = (lo + hi)/2; if(F([cx + d[0]*m, cy + d[1]*m, z]) < 0) lo = m; else hi = m; } pts.push([cx + d[0]*lo, cy + d[1]*lo]); }
  let per = 0; for(let i = 0; i < pts.length; i++){ const a = pts[i], b = pts[(i + 1) % pts.length]; per += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return {per, w:Math.max(...xs) - Math.min(...xs), d:Math.max(...ys) - Math.min(...ys), pts}; }
const out = {};
for(const z of [270, 200, 150, 100, 60, 30, 0]){ const s = section(z, 0, -30); if(s) out['trunk z' + z] = `width ${(s.w/10).toFixed(1)} cm, depth ${(s.d/10).toFixed(1)} cm, girth ${(s.per/10).toFixed(1)} cm`; }
// one thigh, below the crotch: rays from inside the thigh, its own half (the contact face with the other thigh counts as its edge)
for(const z of [-40, -80, -150, -250]){ let best = null; for(const cx of [60, 70, 80, 90]){ const s = section(z, cx, -20, 0); if(s && (!best || s.per > best.per)) best = s; }
  if(best){ const minx = Math.min(...best.pts.map(p => p[0])); out['thigh z' + z] = `girth ${(best.per/10).toFixed(1)} cm, inner face ${minx.toFixed(1)} mm from the midline`; } }
// the gap between the thighs on the midline, by height below the opening
let gap = []; for(const z of [-5, -15, -30, -50, -80, -120]){ let m = 999; for(let y = -120; y <= 60; y += 2){ let x = 0; for(; x < 120; x += .5) if(V.field([x, y, z], 1) < 0) break; if(x < m) m = x; } gap.push(`z${z}: ${(2*m).toFixed(0)} mm`); } out['gap between inner thighs (narrowest, front to back)'] = gap.join(', ');
// the vulva along the deep midline (s) and its parts
const fr = s => V.path.frame(s).M, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
out['outer labia length along the floor (s)'] = (L.sAC - L.sPC).toFixed(0) + ' mm';
// the lip line (where the two outer labia meet) and each labium's width and height, from the stations
const ST = VV.stationList(L).filter(q => q.kind === 'vulva' || q.kind === 'hood'); let lip = [], wid = [], hgt = [];
for(const st of ST){ const c = VV.chain(V, st, 1); lip.push(c[11]); const f = V.path.frame(st.s); const toUH = p => [p[0], (p[1] - f.M[1])*f.n[1] + (p[2] - f.M[2])*f.n[2]];
  wid.push(toUH(c[15])[0]); hgt.push(toUH(c[12])[1]); }
let ll = 0; for(let i = 1; i < lip.length; i++) ll += dist(lip[i], lip[i - 1]);
out['lip line length (anterior to posterior commissure)'] = ll.toFixed(0) + ' mm';
out['outer labium: crease distance from midline (max)'] = Math.max(...wid).toFixed(0) + ' mm; fullest part out from the floor (max) ' + Math.max(...hgt).toFixed(0) + ' mm';
out['inner labia length (frenulum to fourchette, s)'] = (L.lmTop - L.lmBot).toFixed(0) + ' mm; width (median) ' + P.lmW + ' mm';
out['opening length'] = P.introL + ' mm';
out['perineum: fourchette to anal verge (straight)'] = dist(fr(L.sF), fr(L.sAV)).toFixed(0) + ' mm';
out['glans to centre of anus (straight)'] = dist(fr(L.sG), fr(L.sA)).toFixed(0) + ' mm';
out['anterior commissure (deep) at'] = fr(L.sAC).map(v => v.toFixed(0)).join(', ') + ' (x, y, z mm; opening at 0,0,0)';
// the mons: its front and its width at the top of the pubic region (z 125)
const sm = section(125, 0, -30); if(sm){ const front = Math.max(...sm.pts.map(p => p[1])); out['mons front at z125'] = front.toFixed(0) + ' mm forward of the opening'; }
// hip joint level (the thigh's top) and the widest point of the hips
let hw = 0, hz = 0; for(let z = -60; z <= 160; z += 5){ const s = section(z, 0, -30); if(s && s.w > hw){ hw = s.w; hz = z; } } out['hip breadth (widest)'] = (hw/10).toFixed(1) + ' cm at z ' + hz;
for(const k in out) console.log(k.padEnd(52), out[k]);
