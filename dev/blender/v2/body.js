// The body's large form (the lower torso from above the navel, the pelvis, the buttocks, the thighs, the mons) as a smooth signed
// distance, sized by her body fat and moved by the pose. The detailed skin of the vulva and the strip from the mons to the natal cleft
// is built on top of it; the rest of the lower body is laid onto it.
// Frame (mm): X toward her left, Y anterior, Z cranial (standing); origin the centre of the vaginal opening (see REFERENCE3D.md).
// Fat thickness fits (C_soft_tissue.md): buttock 8 + 0.9(BF-15), thigh 5 + 0.75(BF-15), mons 6 + 0.65(BF-15) mm.
var VBODY = (function(){
"use strict";
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (e0, e1, x) => { const t = clamp((x - e0)/(e1 - e0), 0, 1); return t*t*(3 - 2*t); };
const smin = (a, b, k) => { const h = clamp(.5 + .5*(b - a)/k, 0, 1); return b*(1 - h) + a*h - k*h*(1 - h); };
const smax = (a, b, k) => -smin(-a, -b, k);
// rotate v about a unit axis by angle a (Rodrigues)
function rot(v, ax, a){ const c = Math.cos(a), s = Math.sin(a), d = ax[0]*v[0] + ax[1]*v[1] + ax[2]*v[2];
  return [v[0]*c + (ax[1]*v[2] - ax[2]*v[1])*s + ax[0]*d*(1 - c), v[1]*c + (ax[2]*v[0] - ax[0]*v[2])*s + ax[1]*d*(1 - c), v[2]*c + (ax[0]*v[1] - ax[1]*v[0])*s + ax[2]*d*(1 - c)]; }
// ---- the body for a woman and a pose ----
// pose.legs: 0 legs together (hips extended, adducted) .. 1 the exam position (hips flexed about 90 degrees, abducted about 35 each)
function make(P, pose){
  const BF = P.fat, f = clamp((BF - 16)/24, 0, 1.4), legs = clamp(pose.legs || 0, 0, 1);
  const tB = 8 + .9*(BF - 15), tT = 5 + .75*(BF - 15), tM = (6 + .65*(BF - 15))*(P.monsF || 1);   // fat thicknesses (mm)
  // the torso: horizontal sections, an ellipse whose size and centre change with height
  const torso = z => { const t = clamp((z - 60)/220, 0, 1); // 60: the hips; 280: above the navel
    const a = 158 + 1.15*tB - (24 + .4*tB)*ss(0, 1, t), bf = 78 + .9*tT + 10*f - 6*t, bb = 92 + .8*tB - 18*t;
    return {a, bf, bb, yc:-8}; };
  // the thighs: tapered capsules from the hip down, swung about the hip joints by the pose
  const thighs = [1, -1].map(s => { const H = [s*86, -8, 46], flex = legs*Math.PI*.52, abd = legs*.6;
    const T0 = [s*(112 + .35*tT), -4, 70], K = [s*(64 + .2*tT), 6, -420];
    const sw = v => { let w = [v[0] - H[0], v[1] - H[1], v[2] - H[2]]; w = rot(w, [0, 1, 0], -s*abd); w = rot(w, [1, 0, 0], -flex); return [H[0] + w[0], H[1] + w[1], H[2] + w[2]]; };
    // the upper end stays with the pelvis (the hip's soft tissue), the shaft swings with the femur
    const A = [T0[0], T0[1], T0[2]], B = sw(K), axis = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...axis);
    return {s, A, B, ax:axis.map(x => x/L), L, r0x:58 + .95*tT, r0y:66 + .95*tT, r1:48 + .45*tT, H}; });
  // the buttocks: a rounded mass each side (gluteus maximus under the main female fat depot), spread and drawn up by hip flexion
  const butt = [1, -1].map(s => ({s, c:[s*(64 + 10*legs), -84 + 10*legs, 44 + 8*legs], r:[74 + .55*tB, 54 + .75*tB - 8*legs, 82 + .5*tB]}));
  // the mons: a fat pad over the symphysis, its most prominent point about 25-50 mm in front of the bone
  const mons = {c:[0, 42 + tM*.55, 92], r:[64 + .8*tM, 16 + tM*.75, 44 + .4*tM]};
  // the floor between the thighs: the midline path of the strip (from the reference rig), lowered a little at the sides
  const ell = (p, c, r) => { const q = [(p[0] - c[0])/r[0], (p[1] - c[1])/r[1], (p[2] - c[2])/r[2]], l = Math.hypot(q[0], q[1], q[2]); return (l - 1)*Math.min(r[0], r[1], r[2]); };
  function thighD(p, T){ const w = [p[0] - T.A[0], p[1] - T.A[1], p[2] - T.A[2]], h = clamp((w[0]*T.ax[0] + w[1]*T.ax[1] + w[2]*T.ax[2])/T.L, -.15, 1);
    const c = [T.A[0] + T.ax[0]*h*T.L, T.A[1] + T.ax[1]*h*T.L, T.A[2] + T.ax[2]*h*T.L], d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    const rr = h < 0 ? 1 : 1 - .55*Math.pow(h, 1.2), rx = T.r0x*rr + T.r1*(1 - rr)*.0, ry = T.r0y*rr; void rx;
    // an elliptical section (wider front to back at the top)
    const e = [d[0], d[1], d[2]], ex = T.r0x*rr + (1 - rr)*T.r1, ey = T.r0y*rr + (1 - rr)*T.r1, q = Math.hypot(e[0]/ex, e[1]/ey, e[2]/Math.max(ex, ey)); return (q - 1)*Math.min(ex, ey); }
  // her side of the body: torso, mons, her buttock and her thigh; the other side's thigh and buttock are kept out, and hers are
  // flattened at the midline, so where the two would cross they touch (the natal cleft; the inner thighs when the legs are together)
  function sdfSide(p, s){ const z = p[2], T = torso(z), yb = p[1] - T.yc;
    let dT = (Math.hypot(p[0]/T.a, yb/(yb > 0 ? T.bf : T.bb)) - 1)*Math.min(T.a, T.bf);
    dT = smax(dT, 52 - z - 12*legs, 18);                                   // the torso's own bottom (the thighs and buttocks carry on below)
    let d = smin(dT, ell(p, mons.c, mons.r), 14);
    const th = thighs[s > 0 ? 0 : 1], bu = butt[s > 0 ? 0 : 1];
    let dB = ell(p, bu.c, bu.r), dTh = thighD(p, th);
    const mid = .45 - s*p[0];                                              // >0 on the wrong side of the midline
    dB = Math.max(dB, mid); dTh = Math.max(dTh, mid);
    d = smin(d, dB, 16); d = smin(d, dTh, 9 + 6*legs);
    return d; }
  function grad(p, s){ const e = .25, q = [...p]; const g = [0, 0, 0]; for(let a = 0; a < 3; a++){ q[a] = p[a] + e; const d1 = sdfSide(q, s); q[a] = p[a] - e; const d0 = sdfSide(q, s); q[a] = p[a]; g[a] = (d1 - d0)/(2*e); }
    const l = Math.hypot(...g) || 1; return [g[0]/l, g[1]/l, g[2]/l]; }
  // move a point onto the surface along the gradient
  function project(p, s, it){ let q = [...p]; for(let i = 0; i < (it || 6); i++){ const d = sdfSide(q, s), g = grad(q, s); q = [q[0] - g[0]*d, q[1] - g[1]*d, q[2] - g[2]*d]; if(Math.abs(d) < .02) break; } return q; }
  // from inside the body, along a ray, to the surface (first exit)
  function ray(o, dir, s, maxL){ let t = 0, d0 = sdfSide(o, s); if(d0 > 0) return project(o, s);
    const L = maxL || 400; let prev = 0; while(t < L){ const p = [o[0] + dir[0]*t, o[1] + dir[1]*t, o[2] + dir[2]*t], d = sdfSide(p, s);
      if(d > 0){ let a = prev, b = t; for(let i = 0; i < 20; i++){ const m = (a + b)/2, pm = [o[0] + dir[0]*m, o[1] + dir[1]*m, o[2] + dir[2]*m]; if(sdfSide(pm, s) > 0) b = m; else a = m; } return [o[0] + dir[0]*b, o[1] + dir[1]*b, o[2] + dir[2]*b]; }
      prev = t; t += Math.max(.6, Math.min(-d*.8, 6)); }
    return [o[0] + dir[0]*L, o[1] + dir[1]*L, o[2] + dir[2]*L]; }
  // walk along the surface inside a plane (point, unit normal of the plane), from a start, away from a direction hint, sampling at arc lengths
  function walk(start, planeN, away, s, lens, step){ const out = [], h = step || .8; let p = project(start, s), dirPrev = null, sAcc = 0, li = 0;
    const tang = q => { const g = grad(q, s); let t = [g[1]*planeN[2] - g[2]*planeN[1], g[2]*planeN[0] - g[0]*planeN[2], g[0]*planeN[1] - g[1]*planeN[0]]; const l = Math.hypot(...t) || 1; t = t.map(x => x/l);
      const ref = dirPrev || away; if(t[0]*ref[0] + t[1]*ref[1] + t[2]*ref[2] < 0) t = t.map(x => -x); return t; };
    let guard = 0;
    while(li < lens.length && guard++ < 4000){ const t = tang(p); let q = [p[0] + t[0]*h, p[1] + t[1]*h, p[2] + t[2]*h];
      // back onto the surface, staying in the plane
      for(let i = 0; i < 3; i++){ const d = sdfSide(q, s), g = grad(q, s), gn = g[0]*planeN[0] + g[1]*planeN[1] + g[2]*planeN[2], gp = [g[0] - planeN[0]*gn, g[1] - planeN[1]*gn, g[2] - planeN[2]*gn], gl = Math.hypot(...gp) || 1; q = [q[0] - gp[0]/gl*d, q[1] - gp[1]/gl*d, q[2] - gp[2]/gl*d]; }
      const seg = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      while(li < lens.length && sAcc + seg >= lens[li]){ const k = (lens[li] - sAcc)/(seg || 1); out.push([p[0] + (q[0] - p[0])*k, p[1] + (q[1] - p[1])*k, p[2] + (q[2] - p[2])*k]); li++; }
      sAcc += seg; dirPrev = [q[0] - p[0], q[1] - p[1], q[2] - p[2]].map(x => x/(seg || 1)); p = q; }
    while(out.length < lens.length) out.push(p); return out; }
  return {P, pose, sdfSide, grad, project, ray, walk, thighs, butt, mons, torso, legs, f, tB, tT, tM};
}
return {make, rot};
})();
if(typeof module !== "undefined") module.exports = VBODY;
