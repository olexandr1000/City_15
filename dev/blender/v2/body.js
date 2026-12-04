// The body's large form: the lower torso from above the navel, the pelvis, the hips, the buttocks, the thighs to mid-thigh and the
// mons, as a smooth signed distance built from overlapping masses (the way a sculptor blocks in a body), each placed and sized from
// measured adult women and from her body fat. Standing, legs together; the other positions are made by skinning the mesh about the
// hip joints. The detailed strip (mons, vulva, perineum, anus, natal cleft) is built on top of it.
// Frame (mm): X toward her left, Y anterior, Z cranial; origin the centre of the vaginal opening (about the crotch level).
// Targets for the reference woman (about BMI 22, body fat 27%, 163 cm): natural waist about 26 cm across, 19 deep, at about +270;
// navel and iliac crests about +200; hips 34-36 cm across at the trochanters (about +40), buttock depth 22-23 cm (front of the
// mons to the back of the buttocks); thigh about 59 cm round just below the crotch, 50 cm at mid-thigh; the inner thighs about 8 cm
// apart at the crotch (the genitocrural creases at X about +-40), meeting 6-8 cm lower; gluteal furrow about -25 to -35.
// Fat thickness fits (C_soft_tissue.md): buttock 8 + 0.9(BF-15), thigh 5 + 0.75(BF-15), mons 6 + 0.65(BF-15) mm.
var VBODY = (function(){
"use strict";
// (transitions use the smoother step: continuous in curvature too, so they leave no line in the highlights)
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (e0, e1, x) => { const t = clamp((x - e0)/(e1 - e0), 0, 1); return t*t*t*(t*(6*t - 15) + 10); }, mix = (a, b, t) => a + (b - a)*t;
const smin = (a, b, k) => { const h = clamp(.5 + .5*(b - a)/k, 0, 1); return b*(1 - h) + a*h - k*h*(1 - h); }, smax = (a, b, k) => -smin(-a, -b, k);
// an ellipsoid's (approximate) signed distance
const ell = (p, c, r) => { const q0 = (p[0] - c[0])/r[0], q1 = (p[1] - c[1])/r[1], q2 = (p[2] - c[2])/r[2], k0 = Math.hypot(q0, q1, q2), k1 = Math.hypot(q0/r[0], q1/r[1], q2/r[2]); return k0 < 1e-9 ? -Math.min(...r) : k0*(k0 - 1)/k1; };
// an egg-shaped section swept along a line, with separate medial / lateral / front / back half-widths that change along it
function egg(p, A, B, sec, s){ const ax = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...ax), u = ax.map(x => x/L);
  const w = [p[0] - A[0], p[1] - A[1], p[2] - A[2]], h = w[0]*u[0] + w[1]*u[1] + w[2]*u[2], t = clamp(h/L, 0, 1);
  const c = [A[0] + u[0]*t*L, A[1] + u[1]*t*L, A[2] + u[2]*t*L], d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
  // the section's frame: across (toward her side), front
  // (the half-widths blend smoothly across the section's axes, so the surface has no crease down the middle of each side)
  const ex = [s, 0, 0], dx = d[0]*ex[0], dy = d[1], S = sec(t), rx = mix(S.med, S.lat, ss(-22, 22, dx)), ry = mix(S.back, S.front, ss(-22, 22, dy));
  const q = Math.hypot(dx/rx, dy/ry), r = Math.min(rx, ry); let dist = (q - 1)*r*(q > 1 ? 1 : .95);
  // the ends: past the top it rounds off into the hip
  // the top end is a dome (the thigh grows out of the hip, no flat cap); the bottom is cut (the edge of the region)
  if(h < 0){ const R = S.cap || 60, sc = Math.sqrt(Math.max(1e-4, 1 - (h/R)*(h/R))); const q2 = Math.hypot(dx/(rx*sc), dy/(ry*sc)); dist = h < -R ? Math.hypot(dx, dy, -h - R) + 0 : (q2 - 1)*r*sc; }
  if(h > L) dist = Math.max(dist, h - L);
  return dist; }
function make(P){
  const BF = P.fat, dF = clamp(BF - 27, -11, 19), tB = 8 + .9*(BF - 15), tT = 5 + .75*(BF - 15), tM = (6 + .65*(BF - 15))*(P.monsF || 1);
  const g = 1 + dF*.012;                                               // overall girth with fat
  // ---- the masses (reference woman; grown with fat where fat collects) ----
  const waist = {c:[0, -22, 262], r:[128*g, 92*(1 + dF*.018), 95]};               // the waist and lower ribs' region
  const belly = {c:[0, 6, 170], r:[118*g, 66*(1 + dF*.03), 86]};                   // the lower belly (in front of the pelvis)
  // the pelvic mass: from the iliac crests (where the waist widens into the hips) down to the trochanters, closed below by the floor
  // between the legs (the strip's midline from the reference rig: mons, vulva, perineum, anus, natal cleft)
  const pelvis = {c:[0, -40, 62], r:[172*g, 100*g, 205]};
  const FY = [140, 90, 70, 45, 33, 16, 0, -8, -30, -40, -60, -90, -130, -200], FZ = [300, 130, 88, 58, 33, 12, 0, -1, 3, 6, 18, 40, 90, 300];
  const floorZ = (x, y) => { let i = 0; while(i < FY.length - 2 && y < FY[i + 1]) i++; const t = clamp((FY[i] - y)/(FY[i] - FY[i + 1]), 0, 1), z = FZ[i] + (FZ[i + 1] - FZ[i])*(t*t*(3 - 2*t)); return z - .004*x*x; };
  const mons = {c:[0, 36 + tM*.45, 88], r:[66 + .7*tM, 22 + .45*tM, 48 + .3*tM]};  // the fat pad over the symphysis
  const hipS = s => ({c:[s*(118 + .5*dF), -46, 46], r:[60 + .9*dF, 80*g, 78]});     // the outer hip (over the trochanter; fat collects here)
  const buttS = s => ({c:[s*(60 + .2*dF), -100 - .35*dF, 34], r:[70 + .7*dF, 58 + .55*tB*.5 + .3*dF, 78 + .3*dF]});
  // the thigh: from inside the hip down toward the knee, converging inward; its section egg-shaped and fullest at the inner thigh
  // a little below the crotch
  const thighS = s => ({A:[s*100, -44, 46], B:[s*80, -22, -430], sec:t => {
    const top = ss(0, .3, t), knee = ss(.15, 1, t), up = ss(-.05, .2, t);
    return {med:mix(38, 82 + .7*tT, top)*(1 - .32*knee), lat:mix(62, 74 + .35*tT, up)*(1 - .28*knee), front:mix(78, 88 + .45*tT, up)*(1 - .34*knee), back:mix(92, 96 + .45*tT, top)*(1 - .38*knee), cap:70}; }});
  function sdfSide(p, s){
    let d = ell(p, waist.c, waist.r);
    d = smin(d, ell(p, belly.c, belly.r), 40);
    d = smin(d, smax(ell(p, pelvis.c, pelvis.r), floorZ(p[0], p[1]) - p[2], 14), 45);
    d = smin(d, ell(p, mons.c, mons.r), 30);
    const mid = .4 - s*p[0], hp = hipS(s), bu = buttS(s), th = thighS(s);
    d = smin(d, ell(p, hp.c, hp.r), 30);
    // the buttock and the thigh stay on her side (where the two sides would cross, they touch: the natal cleft, the inner thighs)
    const dB = Math.max(ell(p, bu.c, bu.r), mid), dT = Math.max(egg(p, th.A, th.B, th.sec, s), mid);
    d = smin(d, dB, 22);
    // the thigh meets the buttock at the gluteal furrow (tight) and the front of the pelvis at the groin (looser)
    const kT = mix(16, 6, ss(-45, -75, p[1])*ss(25, -5, p[2]));
    d = smin(d, dT, kT);
    // above the waist cut nothing more is needed; below the thighs' cut nothing either
    return d; }
  function grad(p, s){ const e = .3, q = [...p], gr = [0, 0, 0]; for(let a = 0; a < 3; a++){ q[a] = p[a] + e; const d1 = sdfSide(q, s); q[a] = p[a] - e; const d0 = sdfSide(q, s); q[a] = p[a]; gr[a] = (d1 - d0)/(2*e); }
    const l = Math.hypot(...gr) || 1; return [gr[0]/l, gr[1]/l, gr[2]/l]; }
  function project(p, s, it){ let q = [...p]; for(let i = 0; i < (it || 10); i++){ const d = sdfSide(q, s), gr = grad(q, s); q = [q[0] - gr[0]*d, q[1] - gr[1]*d, q[2] - gr[2]*d]; if(Math.abs(d) < .02) break; } return q; }
  function ray(o, dir, s, maxL){ let t = 0; const L = maxL || 600; let prev = 0;
    if(sdfSide(o, s) > 0) return project(o, s);
    while(t < L){ const p = [o[0] + dir[0]*t, o[1] + dir[1]*t, o[2] + dir[2]*t], d = sdfSide(p, s);
      if(d > 0){ let a = prev, b = t; for(let i = 0; i < 24; i++){ const m = (a + b)/2, pm = [o[0] + dir[0]*m, o[1] + dir[1]*m, o[2] + dir[2]*m]; if(sdfSide(pm, s) > 0) b = m; else a = m; } return [o[0] + dir[0]*b, o[1] + dir[1]*b, o[2] + dir[2]*b]; }
      prev = t; t += Math.max(.4, Math.min(-d*.7, 6)); }
    return [o[0] + dir[0]*L, o[1] + dir[1]*L, o[2] + dir[2]*L]; }
  // measurements of the shape, to check it against the targets: width across at a height, depth (front to back) at a height, and the
  // girth of a horizontal section through one thigh
  function measure(){ const both = p => Math.min(sdfSide(p, 1), sdfSide(p, -1)), out = {};
    const extent = (z, axis, sign, y0) => { const o = [0, y0, z]; o[axis] = 0; let lo = 0, hi = 400; for(let i = 0; i < 40; i++){ const m = (lo + hi)/2, q = [...o]; q[axis] += sign*m; if(both(q) < 0) lo = m; else hi = m; } return lo; };
    const width = z => { let best = 0; for(let y = -160; y <= 60; y += 10){ const o = [0, y, z]; let lo = 0, hi = 400; for(let i = 0; i < 30; i++){ const m = (lo + hi)/2; if(both([m, y, z]) < 0) lo = m; else hi = m; } if(lo > best) best = lo; } return 2*best; };
    const depth = z => { let f = -999, b = 999; for(let x = 0; x <= 160; x += 8){ for(let y = -260; y <= 160; y += 2){ if(both([x, y, z]) < 0){ f = Math.max(f, y); b = Math.min(b, y); } } } return [f, b, f - b]; };
    for(const z of [270, 200, 120, 60, 40, 0, -40, -150, -250]){ const dpt = depth(z); out[z] = {width:Math.round(width(z)), front:dpt[0], back:dpt[1], depth:dpt[2]}; }
    // the gap between the inner thighs at heights below the crotch, along the line X through Y = thigh centre
    out.gap = [0, -30, -60, -100].map(z => { let x = 0; for(; x < 120; x += .5) if(sdfSide([x, -30, z], 1) < 0) break; return [z, 2*x]; });
    // thigh girth (her left) at heights: march round the section
    out.girth = [-30, -150, -250].map(z => { const th = thighS(1); let c = 0, prev = null; const cx = th.A[0] + (th.B[0] - th.A[0])*((th.A[2] - z)/(th.A[2] - th.B[2])), cy = th.A[1] + (th.B[1] - th.A[1])*((th.A[2] - z)/(th.A[2] - th.B[2]));
      for(let a = 0; a <= 360; a += 3){ const r = a*Math.PI/180, dir = [Math.cos(r), Math.sin(r), 0]; let lo = 0, hi = 200; for(let i = 0; i < 30; i++){ const m = (lo + hi)/2, q = [cx + dir[0]*m, cy + dir[1]*m, z]; if(sdfSide(q, 1) < 0 && q[0] > .4) lo = m; else hi = m; } const q = [cx + dir[0]*lo, cy + dir[1]*lo]; if(prev) c += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; } return [z, Math.round(c)]; });
    return out; }
  return {P, sdfSide, grad, project, ray, measure, tB, tT, tM};
}
return {make};
})();
if(typeof module !== "undefined") module.exports = VBODY;
