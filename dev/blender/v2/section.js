// The body's half cross-section in a station plane, traced as a contour: from the midline surface outward along the skin.
// The plane holds the point M, the across axis (X, toward side s) and the outward normal n; the curve is returned as points (u across,
// h along n, a arc length) and in 3D. One side's field (sdfSide) ends at the midline plane, so where two parts touch (the natal cleft,
// the inner thighs) the curve runs along that contact face.
var VSECT = (function(){
"use strict";
function half(f, M, n, s, o){ o = o || {}; const step = o.step || .4, Lmax = o.Lmax || 120, h0 = o.h0 === undefined ? -40 : o.h0;
  const P3 = (u, h) => [s*u, M[1] + n[1]*h, M[2] + n[2]*h], F = (u, h) => f(P3(u, h), s);
  const G = (u, h) => { const e = .05; return [(F(u + e, h) - F(u - e, h))/(2*e), (F(u, h + e) - F(u, h - e))/(2*e)]; };
  // the midline surface: from inside (h0) out along n until outside
  let u = o.u0 === undefined ? .05 : o.u0, h = h0;
  if(o.start){ [u, h] = o.start; for(let k = 0; k < 30; k++){ const v = F(u, h), g = G(u, h), q = g[0]*g[0] + g[1]*g[1] || 1; u -= v*g[0]/q; h -= v*g[1]/q; if(Math.abs(v) < 1e-4) break; } }
  else { if(F(u, h) > 0) return null;
    let lo = h, hi = h; while(F(u, hi) < 0 && hi < 300) hi += 2; lo = hi - 2; for(let i = 0; i < 40; i++){ const m = (lo + hi)/2; if(F(u, m) < 0) lo = m; else hi = m; } h = (lo + hi)/2; }
  // the walking direction keeps the inside on the same hand all the way (so it rounds sharp folds and the ends of narrow slits instead
  // of turning back), chosen at the start to head away from the midline
  const out = [{u, h, a:0, p:P3(u, h)}]; let a = 0, sg = 0;
  for(let it = 0; it < 6000 && a < Lmax; it++){ const g = G(u, h), gl = Math.hypot(g[0], g[1]) || 1; if(!sg){ const d = o.dir || [1, 0]; sg = (g[1]*d[0] - g[0]*d[1]) >= 0 ? 1 : -1; } const t = [sg*g[1]/gl, -sg*g[0]/gl];
    let un = u + t[0]*step, hn = h + t[1]*step;
    for(let k = 0; k < 6; k++){ const v = F(un, hn), gg = G(un, hn), q = gg[0]*gg[0] + gg[1]*gg[1] || 1; un -= v*gg[0]/q; hn -= v*gg[1]/q; if(Math.abs(v) < 1e-3) break; }
    const da = Math.hypot(un - u, hn - h); if(da < 1e-4) break; a += da; u = un; h = hn; out.push({u, h, a, p:P3(u, h)}); }
  return out; }
// a point at arc length a along a traced curve
function at(C, a){ if(a <= 0) return C[0]; let i = 1; while(i < C.length - 1 && C[i].a < a) i++; const A = C[i - 1], B = C[i], t = (a - A.a)/((B.a - A.a) || 1);
  return {u:A.u + (B.u - A.u)*t, h:A.h + (B.h - A.h)*t, a, p:[0, 1, 2].map(k => A.p[k] + (B.p[k] - A.p[k])*t)}; }
return {half, at};
})();
if(typeof module !== "undefined") module.exports = VSECT;
