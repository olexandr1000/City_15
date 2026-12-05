// The vulva, perineum and anus as one detailed skin laid on the body (the 3D rebuild).
// Frame (mm), the body's: X toward her left, Y anterior, Z cranial (standing); origin the centre of the vaginal opening.
// How it is built:
// - The deep midline is the body's own skin in the midline plane (just off it, so the parts that end at the midline are left out):
//   up the front of the mons, along the floor of the vulva, round the anus and up the bottom of the natal cleft to the sacrum. Arc
//   length along it (s, 0 at the opening, positive toward the mons) places every landmark from her measurements.
// - Cross-sections (stations) stand across that midline. In each, the skin is one chain of control points per side, from the midline
//   out: the opening's rim, the vestibule floor to Hart's line, up the inner face of the inner labium, over its free edge, down its
//   outer face to the groove between the labia, up the inner face of the outer labium (touching its pair, or pressed on the inner labium
//   where that stands between), round its fullest part, back up its outer face to the groin crease, and down the inner thigh.
// - The outer labia are fat bolsters added to the body's field along the deep midline, so the body's own surface gives their contact
//   with each other (the closed cleft), with the inner labia and with the thighs (the groin creases). The thin parts (inner labia, hood,
//   vestibule, opening) are made in each section from her traits. Pockets (vagina, anus, urethra, the space under the hood with the
//   glans) are cut into the grid and run into the body (VLOFT).
// Sources for the numbers: dev/blender/REFERENCE3D.md (and research/).
var VVULVA = (function(){
"use strict";
const R = typeof require !== "undefined" ? require : null;
const VBODY = R ? R('./body.js') : window.VBODY, VLOFT = R ? R('./loft.js') : window.VLOFT, VSECT = R ? R('./section.js') : window.VSECT;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a)*t;
const sst = (e0, e1, x) => { const t = clamp((x - e0)/(e1 - e0), 0, 1); return t*t*(3 - 2*t); };
const smin = (a, b, k) => { if(k <= 0) return Math.min(a, b); k *= 1.5; const h = Math.max(k - Math.abs(a - b), 0)/k; return Math.min(a, b) - h*h*h*k/6; };
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x/l); };

// ---- the deep midline: the body's midline skin traced both ways from the opening (0.5 mm steps) ----
function deepPath(f, sig){ const F = (y, z) => f([.05, y, z], 1), e = .05, G = (y, z) => [(F(y + e, z) - F(y - e, z))/(2*e), (F(y, z + e) - F(y, z - e))/(2*e)];
  function run(dir, Lmax){ let lo = -30, hi = 30; for(let i = 0; i < 40; i++){ const m = (lo + hi)/2; if(F(0, m) > 0) lo = m; else hi = m; }
    let y = 0, z = (lo + hi)/2, a = 0, tp = null; const out = [[y, z, 0]];
    while(a < Lmax){ const g = G(y, z), gl = Math.hypot(...g) || 1; let t = [g[1]/gl, -g[0]/gl]; if(tp){ if(t[0]*tp[0] + t[1]*tp[1] < 0) t = [-t[0], -t[1]]; } else if(t[0]*dir < 0) t = [-t[0], -t[1]];
      let yn = y + t[0]*.5, zn = z + t[1]*.5; for(let k = 0; k < 6; k++){ const v = F(yn, zn), q = G(yn, zn), qq = q[0]*q[0] + q[1]*q[1] || 1; yn -= v*q[0]/qq; zn -= v*q[1]/qq; if(Math.abs(v) < 1e-3) break; }
      const da = Math.hypot(yn - y, zn - z); a += da; tp = [(yn - y)/da, (zn - z)/da]; y = yn; z = zn; out.push([y, z, a*dir]); }
    return out; }
  const A = run(1, 245), P = run(-1, 360), pts = P.slice(1).reverse().concat(A);
  const S = pts.map(p => p[2]), Y = pts.map(p => p[0]), Z = pts.map(p => p[1]), N = pts.map(p => norm(G(p[0], p[1])));
  // (round the top of the cleft the midline turns sharply, from the vestibule's front wall under the hood to the underside of the mons,
  // about a 15 mm radius: the outer labia lie on the inside of that turn, 5-10 mm out from it, and offset that far their surface
  // folded into a line across the top of the labia; in a real body the labia's fat rounds over the corner. So the midline used as their
  // frame is smoothed there (a Gaussian along it, about 6 mm), its normals taken from the smoothed curve; elsewhere it is the skin's own)
  sig = sig === undefined ? 6 : sig;
  if(sig > 0){ const wt = s => sst(36, 48, s)*(1 - sst(86, 102, s)), Ys = Y.slice(), Zs = Z.slice();
    for(let i = 0; i < S.length; i++){ const sg = sig*wt(S[i]); if(sg < .2) continue; const r = Math.ceil(3*sg/.5); let w = 0, y = 0, z = 0;
      for(let j = Math.max(0, i - r); j <= Math.min(S.length - 1, i + r); j++){ const d = (S[j] - S[i])/sg, q = Math.exp(-.5*d*d); w += q; y += q*Y[j]; z += q*Z[j]; }
      Ys[i] = y/w; Zs[i] = z/w; }
    for(let i = 0; i < S.length; i++){ Y[i] = Ys[i]; Z[i] = Zs[i]; }
    for(let i = 1; i < S.length - 1; i++){ const k = wt(S[i]); if(k <= 0) continue; let n = norm([Z[i + 1] - Z[i - 1], -(Y[i + 1] - Y[i - 1])]);
      if(n[0]*N[i][0] + n[1]*N[i][1] < 0) n = [-n[0], -n[1]]; N[i] = norm([mix(N[i][0], n[0], k), mix(N[i][1], n[1], k)]); } }
  // the frame at arc length s: the point, the tangent (toward the mons) and the outward normal
  function frame(s){ let i = 0, j = S.length - 1; s = clamp(s, S[0], S[j]); while(j - i > 1){ const m = (i + j) >> 1; if(S[m] <= s) i = m; else j = m; }
    const t = (s - S[i])/((S[j] - S[i]) || 1), y = mix(Y[i], Y[j], t), z = mix(Z[i], Z[j], t), n = norm([mix(N[i][0], N[j][0], t), mix(N[i][1], N[j][1], t)]);
    // tangent: the normal turned a quarter toward increasing s
    let tg = [n[1], -n[0]]; const dy = Y[j] - Y[i], dz = Z[j] - Z[i]; if(tg[0]*dy + tg[1]*dz < 0) tg = [-tg[0], -tg[1]];
    return {s, M:[0, y, z], n:[0, n[0], n[1]], t:[0, tg[0], tg[1]]}; }
  // path coordinates of a point in the vulva's region (s, h along the normal, u across), through a lookup grid of the nearest path
  // point (1 mm cells; y -70..110, z -70..100)
  const gy0 = -70, gz0 = -70, GW = 181, GH = 171, near = new Int32Array(GW*GH), i0 = S.findIndex(v => v > -60), i1 = S.findIndex(v => v > 95);
  for(let a = 0; a < GW; a++) for(let b = 0; b < GH; b++){ const y = gy0 + a, z = gz0 + b; let bi = i0, bd = 1e9; for(let i = i0; i < i1; i += 2){ const d = (Y[i] - y)**2 + (Z[i] - z)**2; if(d < bd){ bd = d; bi = i; } } near[a*GH + b] = bi; }
  function coords(p){ const a = Math.round(p[1] - gy0), b = Math.round(p[2] - gz0); if(a < 0 || b < 0 || a >= GW || b >= GH) return null;
    let bi = near[a*GH + b], bd = 1e9; for(let i = Math.max(1, bi - 4); i < Math.min(S.length - 1, bi + 5); i++){ const d = (Y[i] - p[1])**2 + (Z[i] - p[2])**2; if(d < bd){ bd = d; bi = i; } }
    // refine on the segment either side
    let best = null; for(const k of [bi - 1, bi]){ if(k < 0 || k + 1 >= S.length) continue; const ay = Y[k], az = Z[k], dy = Y[k + 1] - ay, dz = Z[k + 1] - az, L2 = dy*dy + dz*dz || 1;
      const t = clamp(((p[1] - ay)*dy + (p[2] - az)*dz)/L2, 0, 1), qy = ay + dy*t, qz = az + dz*t, d = (p[1] - qy)**2 + (p[2] - qz)**2;
      if(!best || d < best.d) best = {d, s:mix(S[k], S[k + 1], t), qy, qz, n:norm([mix(N[k][0], N[k + 1][0], t), mix(N[k][1], N[k + 1][1], t)])}; }
    return {s:best.s, h:(p[1] - best.qy)*best.n[0] + (p[2] - best.qz)*best.n[1], u:Math.abs(p[0])}; }
  return {S, Y, Z, N, frame, coords}; }

// ---- her landmarks along the deep midline (arc length s, mm) ----
function landmarks(P, pose){ const ar = pose.ar || 0, gl = P.glansL*(1 + .3*ar);
  const sIt = P.introL/2, sIb = -P.introL/2, sF = sIb - 2.5, sPC = sF - 7, sAV = sF - P.perL, sA = sAV - 8, sAVB = sA - 8;
  const sU = sIt + P.urIntro, sG = sU + P.clitUr, sFr = sG - gl*.55 - 1.2, sMg = sG - gl*(.5 - .9*(1 - P.hoodCover)), sAC = sG + P.hoodL*1.3;
  return {sIt, sIb, sF, sPC, sAV, sA, sAVB, sU, sG, sFr, sMg, sAC, lmTop:sFr + 2, lmBot:sF + 1}; }

function make(P, pose){ pose = pose || {};
  const ar = pose.ar || 0, legs = pose.legs || 0, push = pose.push || 0, part = pose.part || 0;
  const B0 = VBODY.make(Object.assign({}, P, {noMaj:1})), path = deepPath(B0.sdfSide, P.pathSm), L = landmarks(P, pose);
  const BF = P.fat, fatK = clamp((BF - 16)/24, 0, 1.3);
  // ---- the body's own floor under the outer labia: its height along each station's normal, by arc length s and distance across u
  // (a table, every 0.5 mm of s and 1 mm across; held from climbing the thigh's side, where the pads end) ----
  const fS0 = L.sPC - 24, fS1 = L.sAC + 32, fNS = Math.round((fS1 - fS0)*2) + 1, fNU = 66, fT = new Float32Array(fNS*fNU);
  // (the trunk's own floor, without the thighs: where the thighs close under it they would read as floor far below; the first way out
  // of the body going outward along the normal)
  for(let i = 0; i < fNS; i++){ const fr = path.frame(fS0 + i/2); let prev = 0;
    for(let u = 0; u < fNU; u++){ const F = h => B0.sdfSide([u + .05, fr.M[1] + fr.n[1]*h, fr.M[2] + fr.n[2]*h], 1, true);
      let lo = -30, hi = null; if(F(lo) > 0){ fT[i*fNU + u] = prev; continue; }
      for(let h = -29; h <= 30; h += 1) if(F(h) > 0){ hi = h; break; } else lo = h;
      if(hi === null){ fT[i*fNU + u] = prev; continue; }
      for(let k = 0; k < 24; k++){ const m = (lo + hi)/2; if(F(m) < 0) lo = m; else hi = m; } let h = (lo + hi)/2;
      if(u > 0) h = Math.min(h, prev + .6); fT[i*fNU + u] = prev = h; } }
  // the floor is a smooth surface, so the table is smoothed (about 1.5 mm across, 1 mm along) and read with a cubic B-spline, smooth in
  // value, slope and bend: read straight-line between samples its slope jumped at each millimetre (by up to 1 mm per mm where the floor
  // turns down into the groin crease), the pad's height above it jumped with it, and its blend into the thigh showed a lumpy line down the
  // outer side of each labium
  { const blur = (n, m, get, put, sg) => { if(sg <= 0) return; const R = Math.ceil(3*sg), w = []; let ws = 0; for(let k = -R; k <= R; k++){ w.push(Math.exp(-k*k/(2*sg*sg))); ws += w[w.length - 1]; }
      const row = new Float32Array(m); for(let a = 0; a < n; a++){ for(let b = 0; b < m; b++){ let v = 0; for(let k = -R; k <= R; k++) v += w[k + R]*get(a, b + k); row[b] = v/ws; } for(let b = 0; b < m; b++) put(a, b, row[b]); } };
    const su = P.floorSmU ?? 1.5, ss2 = (P.floorSmS ?? 1)*2;
    // (across: mirrored at the midline, where the floor is symmetric; along: held at the ends)
    blur(fNS, fNU, (i, u) => fT[i*fNU + Math.min(fNU - 1, Math.abs(u))], (i, u, v) => { fT[i*fNU + u] = v; }, su);
    blur(fNU, fNS, (u, i) => fT[clamp(i, 0, fNS - 1)*fNU + u], (u, i, v) => { fT[i*fNU + u] = v; }, ss2); }
  const bsw = t => { const t2 = t*t, t3 = t2*t; return [(1 - 3*t + 3*t2 - t3)/6, (4 - 6*t2 + 3*t3)/6, (1 + 3*t + 3*t2 - 3*t3)/6, t3/6]; };
  function floorH(s, u){ const x = clamp((s - fS0)*2, 0, fNS - 1.001), y = clamp(Math.abs(u), 0, fNU - 1.001), i = Math.floor(x), j = Math.floor(y), A = bsw(x - i), B = bsw(y - j);
    let v = 0; for(let a = 0; a < 4; a++){ const ii = clamp(i - 1 + a, 0, fNS - 1); for(let b = 0; b < 4; b++){ const jj = Math.min(fNU - 1, Math.abs(j - 1 + b)); v += A[a]*B[b]*fT[ii*fNU + jj]; } } return v; }
  // ---- the inner labia: a blade per side from Hart's line, standing up and leaning in to meet its pair at rest ----
  const lmEnv = s => { const t = clamp((L.lmTop - s)/(L.lmTop - L.lmBot), 0, 1), pk = {ant:.3, mid:.5, post:.72, even:.5}[P.lmShape], u = t < pk ? t/(2*pk) : .5 + (t - pk)/(2*(1 - pk));
    return Math.pow(Math.max(0, Math.sin(Math.PI*u)), P.lmShape === "even" ? .4 : .8); };
  // the outer labia: fullness along their length (none at the commissures), height out from the floor (the fat pad: about 12 mm plus
  // 0.35 mm per point of body fat over 15%, research C), width
  const majEnv = s => Math.pow(Math.max(0, Math.sin(Math.PI*clamp((s - L.sPC)/(L.sAC - L.sPC), 0, 1))), .55);
  // the fat of the outer labia runs on past the commissures (into the mons in front, thinning over the perineum behind); only the
  // cleft between them ends there, where the two pads join across the midline
  // (in front the fat thins out over about 3.5 cm as the labia run into the mons, so they merge without a step)
  const padEnv = s => Math.pow(sst(L.sPC - 14, L.sPC + 10, s), .6)*(1 - sst(L.sAC - (P.padEndA ?? 10), L.sAC + (P.padEndB ?? 44), s));
  // how deep the cleft between them is (1 = down to the floor): it shallows toward both commissures, the pads joining from the
  // bottom up, so each end of the cleft is a rounded notch
  const slit = s => sst(L.sPC, L.sF, s)*(1 - sst(L.sAC - 6, L.sAC, s));
  const majH0 = (10.5 + .35*(BF - 15))*P.majF*(1 - .25*legs)*(1 - .15*ar), majWd = P.majW*(.85 + .3*fatK);
  const asym = sd => 1 + sd*P.lmAsym/Math.max(8, P.lmW)*.5;
  const intro = s => sst(L.sIt + 1, L.sIt - 1, s)*sst(L.sIb - 1, L.sIb + 1, s);
  // the blade at station s on side sd: its centre line, thickness and faces in (u across, h out of the floor)
  function blade(s, sd){ const env = lmEnv(s), mE = majEnv(s), it = intro(s);
    const rimX = .25 + it*(push*(5 + 2*Math.min(P.parity, 3)) + part*7 + ar*1.5)*Math.sqrt(Math.max(0, 1 - Math.pow(s/(P.introL/2 + 1), 2)));
    const hart = 5.5 + 1.5*ar + 4*part + rimX*.4 + 2*it;
    const lw = Math.max(.6, P.lmW*env*asym(sd)*(1 + .9*ar)), lt = P.lmThick*(1 + 1.2*ar)*(.55 + .45*env) + .3, base = hart + lt*.5;
    const majH = majH0*mE + 1.5, contact = majH*.72, prot = Math.max(0, lw - contact), lean = 1 - part, droop = clamp(prot/18, 0, 1)*1.1 + part*1.3;
    const tipIn = Math.max(lt*.35 + .25, base*(1 - .92*lean)), upH = Math.min(lw, contact);
    const C = f => { const h = lw*f; if(h <= upH){ const k = h/Math.max(upH, .01); return [mix(base, tipIn, Math.pow(k, .8)), .4 + h*(1 - .25*part)]; }
      const e = h - upH; return [tipIn + e*Math.sin(droop), .4 + upH*(1 - .25*part) + e*Math.cos(droop)]; };
    // (where the inner labium stands out past the outer labia's lips, those close on it and press it to a thin ribbon: a soft fold of
    // skin with no fat in it, it flattens)
    const thick = f => lt*(1 - .55*f)*(1 - .25*Math.max(0, f - .85)/.15)*(1 - .45*sst(contact - 1, contact + 3, lw*f)*(1 - part));
    const Cn = f => { const a = C(Math.max(0, f - .02)), b = C(Math.min(1, f + .02)), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz/l, -dx/l]; };
    const face = (f, side) => { const c = C(f), n = Cn(f), t = thick(f)*.5*side; return [c[0] + n[0]*t, c[1] + n[1]*t]; };
    const edge = (() => { const c = C(1), a = C(.96), dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz) || 1; return [c[0] + dx/l*thick(1)*.45, c[1] + dz/l*thick(1)*.45]; })();
    const groove = [Math.max(base + lt*.5 + 1.6, face(.3, 1)[0] + 1.2), .8];
    return {env, rimX, hart, lw, lt, base, majH, prot, C, face, edge, groove}; }
  // ---- the hood: the prepuce over the glans and the body of the clitoris, a rounded ridge in the top of the cleft (about 10-20 mm wide,
  // research B), proudest at its free edge over the glans and flattening into the anterior commissure ----
  const gw = P.glansW*(1 + .3*ar), hw = gw*.5 + 2.4 + (P.dbl ? 1.2 : 0), hM = gw*.9 + 1.2;
  const hoodH = s => mix(hM, 1.6, sst(L.sMg, L.sAC + 6, s));
  function hoodPts(s){ const hH = hoodH(s), k = 1 - .55*sst(L.sAC - 4, L.sAC + 8, s);
    return [[0, hH], [hw*.35*k, hH - .25], [hw*.7*k, hH - 1], [hw*k, Math.max(.3, hH - 2.4)], [hw*k + .5, Math.max(.3, hH - 3.8)], [hw*k + 1.1, Math.max(.3, hH - 4.6)],
      [hw*k + 1.6, Math.max(.3, hH - 5.1)], [hw*k + 2.2, .3], [hw*k + 3, .25]]; }
  // the inner structures of a station (u across, h out of the floor): its own nine chain points (midline to the groove between the
  // labia) and its outline from that groove upward, which the outer labium's inner face lies against
  // (the vestibule ends behind the fourchette and the hood in the anterior commissure: there the outer labia meet down to the floor)
  // (they are gone by the point where the cleft starts to close from the bottom (slit below 1): the stations past it are the closed
  // cleft's own skin, so the vestibule and the hood must have shrunk to the midline by then, or the rows between fold)
  const wIn = s => sst(L.sF - .2, L.sF + 4.5, s)*(1 - sst(L.sAC - 15, L.sAC - 6.3, s));
  function innerAt(s, sd){ const I = innerRaw(s, sd), w = wIn(s); if(w > .999) return I;
    const sc = q => [q[0]*mix(.04, 1, w), q[1]*w];
    return {pts:I.pts.map((q, k) => { const r = sc(q); r[0] += .05*k*(1 - w); return r; }), outline:I.outline.map(sc), top:I.top*w, b:I.b}; }
  function innerRaw(s, sd){
    if(s > L.sMg + .01){ const pts = hoodPts(s); return {pts, outline:pts.slice().reverse(), top:pts[0][1]}; }
    if(s > L.sFr + .01){ const pts = hoodPts(L.sMg), w = gw*.5 + 1.6; // under the hood's free edge: the glans (the pocket fills it)
      pts[1] = [w, hM - 1.2]; pts[2] = [w + 1.2, hM - 2.4]; return {pts, outline:pts.slice().reverse(), top:hM}; }
    const b = blade(s, sd), out = [b.groove]; for(let i = 0; i <= 12; i++) out.push(b.face(.3 + .7*i/12, 1)); out.push(b.edge);
    const pts = [[0, 0], [b.rimX, 0], [b.hart, .35], b.face(.3, -1), b.face(.75, -1), b.edge, b.face(.75, 1), b.face(.3, 1), b.groove];
    if(s > L.sFr - 2.5){ const k = sst(L.sFr - 2.5, L.sFr, s); pts[0] = [0, .9*k]; pts[1] = [mix(b.rimX, gw*.5 + .4, k), .7*k]; } // the frenulum under the glans
    return {pts, outline:out, top:b.edge[1], b}; }
  // tables of that outline per station (for the outer labium's inner face to lie against), every 0.5 mm of s
  const bT = {}; const bKey = (s, sd) => Math.round(s*2) + ":" + sd;
  function outerFace(s, sd){ const k = bKey(s, sd); if(bT[k]) return bT[k]; const I = innerAt(Math.round(s*2)/2, sd);
    return bT[k] = {pts:I.outline, top:I.top, env:Math.max(lmEnv(s), s > L.sFr ? 1 : 0)}; }
  // the outer labium's inner boundary at height h: the inner labium's outer face plus a skin gap where the blade stands between,
  // else the midline (the two outer labia touch)
  function majInner(s, sd, h){ const o = outerFace(s, sd); if(h > o.top + 1.5) return .4; const P2 = o.pts; let u = .4;
    for(let i = 0; i < P2.length - 1; i++){ const a = P2[i], b = P2[i + 1], lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]); if(h >= lo && h <= hi){ const t = (h - a[1])/((b[1] - a[1]) || 1); u = Math.max(u, mix(a[0], b[0], t) + .3); } }
    if(h < P2[0][1]) u = Math.max(u, P2[0][0]); return u; }
  // the outer labia as a field: a bolster across (u, h) swept along s, its inner side bounded as above
  function majField(p, sd){ if(Math.abs(p[0]) > 60) return 1e3; const c = path.coords(p); if(!c) return 1e3; const env = padEnv(c.s); if(env <= .001) return 1e3;
    // a broad pad lying on the floor between the thighs: its lip at the midline (where the two meet, the closed cleft), its crest a
    // little out from there (about 13 mm, research A/B), then a long slope down toward the groin crease; wider and lower in front
    // (width about 4 times the height), rounder behind (about 2). Its inner side is cut by the boundary above.
    // (lower toward their back end (majPost: 30% less by the opening's level): standing, the lower vulva tucks back between the thighs;
    // two true-scale scans have the outer labia 40 mm below the top of the cleft 3-20 mm behind where full pads put them)
    const H = (majH0*Math.pow(env, mix(.7, 1.3, sst(L.sAC - 10, L.sAC + 20, c.s))) + .6*env)*(1 - (P.majFront ?? .46)*sst(L.sAC - (P.majFront0 || 34), L.sAC + 4, c.s))*(1 - (P.majAnt || 0)*sst(L.sF, L.sAC - 10, c.s))*(1 - (P.majPost ?? 0)*(1 - sst(P.majPost0 ?? 25, P.majPost1 ?? 60, c.s))), back = sst(L.sF + 4, L.sPC - 4, c.s), W = majWd*(.6 + .4*env)*(1.15 - .3*back)*(1 + .15*sst(L.sAC - 30, L.sAC, c.s))*(1 - .45*sst(L.sAC - 4, L.sAC + 24, c.s));
    // (heights from the floor, which curves back into the body away from the midline: about 0.004 x x, as the body's floor table)
    const sl = slit(c.s), t = c.u/W, tc = .45 - .1*back, fl = floorH(c.s, c.u), fl1 = floorH(c.s, c.u + .5);
    // (its outer side slopes all the way down to the groin crease, about 40 mm out (research B; P.padToCrease = 0 stops it at its own
    // width): averaged over five standing scans the front 9 mm below the top of the cleft is level from the midline to 50 mm out, with
    // no groove beside the labia, where a narrow pad left one 5-9 mm deep and the labia stood out like two tubes)
    // (and no further than the visible crease: below the vulva's middle it turns in to run beside the labium)
    const zF = path.frame(c.s).M[2], uF = P.padToCrease === 0 ? W : clamp(Math.min(B0.groinX(zF), P.vcrease === 0 ? 1e9 : B0.vcreaseX(zF)) - (P.padFoot || 3), W, 60), t1 = tc + (uF/W - tc)/.56;
    // (where the cleft is open the two lips dip to meet in it; where they have joined, one rounded top)
    // (the lips: a bolster rounds over into the cleft, its surface turning down to meet its pair (about a 4 mm radius), so the closed cleft
    // shows as a line between two rounded pads, not two flat faces butted together)
    const R = 2.5 + .1*H, w = Math.max(0, c.u - .4), lip = w < R ? sl*(R - Math.sqrt(Math.max(0, R*R - (R - w)*(R - w)))) : 0;
    const lipD = w < R ? sl*Math.min(20, (R - w)/Math.sqrt(Math.max(1e-6, R*R - (R - w)*(R - w)))) : 0;
    const hp = fl - lip + (t < tc ? H*mix(1 - .04*(1 - t/tc)*(1 - t/tc), .8 + .2*Math.sin(Math.PI/2*t/tc), sl) : H*(1 - 1.7*sst(tc, t1, t)));
    const dh = lipD + (fl1 - fl)/.5 + (t < tc ? sl*H*.2*Math.PI/2/tc*Math.cos(Math.PI/2*t/tc)/W : -H*1.7*6*Math.max(0, (t - tc)/(t1 - tc))*(1 - Math.min(1, (t - tc)/(t1 - tc)))/(t1 - tc)/W);
    // (its outer edge, beyond where the slope has gone under the floor, a soft wall: a hard one would cut the blend with the body short)
    const d = -smin(-(c.h - hp)/Math.sqrt(1 + dh*dh), -(c.u - Math.max(1.55*W, t1*W + 2)), 3);
    // (a probe hook: padprobe.js sets globalThis.__dbg to read the pad's terms at a point)
    if(globalThis.__dbg) globalThis.__dbg = {H, W, t, tc, t1, fl, hp, dh, d, a:(c.h - hp)/Math.sqrt(1 + dh*dh), b:c.u - Math.max(1.55*W, t1*W + 2), uF, sl};
    if(sl <= 0) return d; const hCl = fl + .8*H*(1 - sl);
    // the cleft is the space inside the inner boundary and out past its bottom (hCl, where the pads are still one); the pad is what is
    // left (a distance to the cleft's walls and bottom both ways, so points just under its bottom find the bottom, not the far lips)
    return -smin(-d, -Math.min(majInner(c.s, sd, c.h) - c.u, c.h - hCl), 2.2); }
  // the body with the outer labia: a crisp join in their middle (the interlabial groove and the groin creases stay folds), softer toward
  // the commissures where they melt into the mons and the perineum
  // (one: her one side alone, for a mesh of that side; each outer labium then ends at the midline, where it touches its pair)
  function field(p, sd, one){ if(Math.abs(p[0]) > 70 || p[2] > 110 || p[2] < -80) return B0.sdfSide(p, sd);
    let dm = majField(p, sd); if(one) dm = Math.max(dm, .4 - sd*p[0]); if(dm > 40) return B0.sdfSide(p, sd); dm += B0.vcGroove(p, sd); const c = path.coords(p), e = c ? padEnv(c.s) : 0;
    // with the legs together the soft inner thigh yields round the outer labium (it keeps its shape; the two meet in a crease)
    const d0 = B0.sdfSide(p, sd, false, P.abd ? undefined : .4 - dm), dT = B0.thighD(p, sd, P.abd && P.addSoft !== 0);
    // (on their inner side always crisp: a soft join there would bridge the narrow space over the inner labia and the vestibule)
    // (no soft join where the thigh lies against it: that would fill the crease)
    // (where the pad's fat runs out, at both ends, its blend runs out with it: a blend left on with nothing to blend leaves a step
    // where the pad stops)
    // (and it fades by mixing toward the bare body, not by shrinking the blend: a shrinking blend switches its bulge off within a couple
    // of millimetres where the blend becomes narrower than the gap to the pad, which left a small ledge across the lower mons where the
    // pads end at the top)
    // (above the front commissure there is no cleft to keep crisp: there the pads' fat runs on into the mons, and a narrow blend left a
    // concave corner where the pads' shallow top met the mons rising steeply, a bench with a shadow under the mons; a wide blend there
    // fills it, so the side profile is steepest at the top of the cleft and flattens going up, as in the scans)
    const kTop = c ? (P.padTopK ?? 0)*sst(L.sAC + (P.padTopS0 ?? 2), L.sAC + (P.padTopS1 ?? 12), c.s) : 0;
    const k = Math.max(mix(1.2, 5, sst(8, 18, c ? c.u : 99)), kTop)*sst(.6, 6, dT);
    if(P.padFadeOld) return smin(d0, dm, k*sst(0, .35, e));
    const w = sst(0, P.padFadeE ?? .5, e); return w >= 1 ? smin(d0, dm, k) : w <= 0 ? d0 : mix(d0, smin(d0, dm, k), w); }
  // the anal opening's half-width across at a station: a closed pucker at rest (its rim a few millimetres round), wider when bearing down
  const anusRim = s => .9 + (1.2 + push*2.5)*Math.sqrt(Math.max(0, 1 - Math.pow((s - L.sA)/2.2, 2)));
  return {P, pose, B0, path, L, lmEnv, majEnv, padEnv, slit, blade, field, majField, majInner, innerAt, floorH, gw, hM, anusRim}; }

// ---- the stations: from the lower belly over the mons, the hood, the vestibule and the opening, the perineum, round the anus and up
// the natal cleft to the sacrum (s falling) ----
function stationList(L){ const S = [], add = (s, kind, name) => S.push({s, kind, name: name || kind});
  [108, 92, 80, 71].forEach(s => add(s, "mons")); add(L.sAC + 6, "mons"); add(L.sAC + 2.5, "mons");
  add(L.sAC, "hood", "comm"); add(L.sAC - 2.5, "hood"); add(L.sAC - 5.5, "hood"); add(L.sAC - 8, "hood"); add(L.sAC - 10.5, "hood"); add(L.sAC - 13, "hood"); add((L.sAC + L.sMg)/2, "hood"); add(L.sMg + 3.5, "hood"); add(L.sMg + 1.2, "hood");
  add(L.sMg, "margin", "margin"); add(L.sFr, "vulva", "fren");
  for(let k = 1; k <= 5; k++) add(mix(L.sFr, L.sU, k/6), "vulva");
  add(L.sU, "vulva", "meat"); add((L.sU + L.sIt)/2, "vulva"); add(L.sIt, "vulva", "introT"); add(L.sIt/2, "vulva"); add(0, "vulva", "introM"); add(L.sIb/2, "vulva"); add(L.sIb, "vulva", "introB"); add(mix(L.sIb, L.sF, .5), "vulva");
  add(L.sF, "vulva", "fourch"); add(mix(L.sF, L.sPC, .35), "vulva"); add(mix(L.sF, L.sPC, .7), "vulva"); add(L.sPC, "vulva", "pcomm");
  add(L.sPC - 2.5, "perin"); add(L.sPC - 6, "perin"); add(mix(L.sPC, L.sAV, .55), "perin"); add(mix(L.sPC, L.sAV, .8), "perin");
  add(L.sAV, "anus", "avF"); add(L.sA + 4, "anus"); add(L.sA + 1.6, "anus", "anT"); add(L.sA, "anus", "anM"); add(L.sA - 1.6, "anus", "anB"); add(L.sA - 4, "anus"); add(L.sAVB, "anus", "avB");
  [L.sAVB - 5, L.sAVB - 11, -72, -82, -95, -110, -130, -155, -185, -220, -260, -300, -338].forEach(s => add(s, "cleft"));
  S.sort((a, b) => b.s - a.s); return S; }
// rows of the grid between stations: about half a millimetre in the vulva and round the anus, coarser on the mons and up the cleft
// (the spacing between rows changes gradually: a sudden change, fine rows meeting coarse ones on a curved surface, shows as a line across
// the skin in the shading, as it did across the top of the outer labia)
const rowStep = s => s >= 0 ? .45*Math.pow(2.6/.45, sst(55, 105, s)) : .45*Math.pow(2.4/.45, sst(-55, -125, s));
// control segments across (per side, midline out): rim, vestibule to Hart's line, inner face, free edge, outer face, groove, the outer
// labium's inner face, lip, fullest part, outer face, groin crease, thigh
const COLS = [3, 5, 3, 4, 4, 4, 4, 3, 4, 5, 4, 5, 5, 5, 4, 4, 5, 6];

// stations with their own inner structures (the open cleft between the outer labia); elsewhere the skin is the body's own
const isInside = (V, st) => ["vulva", "hood", "margin"].includes(st.kind) && V.slit(st.s) > .995;
// the chain of one side at one station: 19 points (point 0 the midline)
function chain(V, st, sd, uCap){ const fr = V.path.frame(st.s), s = st.s, kind = st.kind;
  const Amax = kind === "cleft" ? 175 : kind === "anus" ? 150 : kind === "perin" ? 120 : kind === "mons" ? 115 : 100;
  const P3 = (u, h) => [sd*u, fr.M[1] + fr.n[1]*h, fr.M[2] + fr.n[2]*h], inside = isInside(V, st);
  // in the vulva the section is followed from the outer labium's inner face just above the groove, outward (so it never enters the
  // closed space over the vestibule); elsewhere from the midline
  let I = null, start = null; const withMaj = inside && V.slit(s) > .6 && V.padEnv(s) > .2;
  if(inside){ I = V.innerAt(s, sd); if(withMaj){ const g = I.pts[8], hs = g[1] + 1.2; start = [V.majInner(s, sd, hs) + .3, hs]; } }
  const C = VSECT.half(V.field, fr.M, fr.n, sd, {Lmax:Amax, step:.3, start, dir:start ? [0, 1] : [1, 0]}); if(!C) throw new Error("no section at s " + s);
  const at = a => VSECT.at(C, a).p;
  // the strip's edge: on the thigh or buttock where the skin is open (down the inner faces at most Hend, out to Uend across)
  // (narrow: the trunk and thigh patches take over beyond it)
  // (beside the vulva, the perineum and the anus one rule, so the edge runs on smoothly where the vulva ends: 16 mm down the thigh's
  // inner face, or a set distance across, narrowing from the vulva to the perineum)
  const crotchK = kind === "perin" || kind === "anus" || kind === "vulva", Hend = crotchK ? 16 : 1e9;
  let Uend = kind === "mons" ? 30 : kind === "cleft" ? 16 : crotchK ? mix(28, 34, sst(V.L.sPC - 8, V.L.sF + 6, s)) : 34;
  // (where the groin crease's groove (body.js vcGroove) comes near the edge, the edge runs on past it onto the thigh, so the fold lies
  // inside the fine strip: a seam stitched along the groove's wall showed as a row of teeth)
  const UendC = (V.P.vcrease !== 0 && V.B0.vcreaseX && kind !== "cleft") ? V.B0.vcreaseX(fr.M[2]) + (V.P.edgePastCrease ?? 15) : 0;
  // (all the way up the mons: fading the edge back in partway up made it cross the body's own groin crease on a diagonal, and that seam
  // tore when the legs closed; P.edgeCreaseZ0/Z1 fade it out between those heights if wanted)
  // (and not at the bottom of the vulva, below about 15 mm up: there the strip's outer corner, run out past the crease, came down onto the
  // top of the thigh's patch, and where the three pieces met the mesh tore)
  if(UendC && UendC < (V.P.edgeCreaseMax ?? 100)) Uend = Math.max(Uend, mix(Uend, V.P.edgeCreaseZ0 === undefined ? UendC : mix(Uend, UendC, sst(V.P.edgeCreaseZ1, V.P.edgeCreaseZ0, fr.M[2])), sst(V.P.edgeCreaseLo0 ?? 10, V.P.edgeCreaseLo1 ?? 22, fr.M[2])));
  // (and where the skin, having come out from the midline, turns back into a contact: the inner thigh against the other thigh below
  // the perineum, the buttock against the thigh: the strip ends at that crease, the patches beyond carry the contact face)
  const contactK = crotchK || kind === "cleft";
  const edgeArc = from => { let open = false; for(let i = 0; i < C.length; i++){ if(C[i].a < from) continue; if(C[i].u > 3) open = true;
    if(C[i].u >= Uend || C[i].h >= Hend || (contactK && open && C[i].u < 1.2)) return C[i].a; } return C[C.length - 1].a - .5; };
  // the floor's height at u (the start of the traced section, before it leaves the floor)
  const floorH = u => { let i = 1; while(i < C.length - 1 && C[i].u < u && Math.abs(C[i].h) < 4) i++; const A = C[i - 1], B = C[i]; return A.h + (B.h - A.h)*clamp((u - A.u)/((B.u - A.u) || 1), 0, 1); };
  const arcAtU = (U, from) => { for(let i = from || 0; i < C.length; i++) if(C[i].u >= U) return C[i].a; return C[C.length - 1].a; };
  if(inside){
    const fl = VSECT.half(V.B0.sdfSide, fr.M, fr.n, sd, {Lmax:20, step:.3}), floorAt = u => { let i = 1; while(i < fl.length - 1 && fl[i].u < u) i++; const A = fl[i - 1], B = fl[i]; return A.h + (B.h - A.h)*clamp((u - A.u)/((B.u - A.u) || 1), 0, 1); };
    const inner = I.pts.map(q => P3(q[0], q[1] + floorAt(q[0])));
    // along the traced section: the outer labium's fullest part (furthest out), the groin crease (back in again)
    const g = I.pts[8], ag = withMaj ? 0 : arcAtU(g[0]); let ig = 0; while(ig < C.length - 1 && C[ig].a < ag) ig++;
    // the first local extremes along the way (3 mm either side): the fullest part, then the crease
    const ext = (from, sign) => { for(let i = from + 1; i < C.length - 10; i++){ let ok = true; for(let j = Math.max(from, i - 10); j <= i + 10; j++) if(sign*(C[j].h - C[i].h) > 1e-6){ ok = false; break; } if(ok) return i; } return -1; };
    let ib = ext(ig, 1); if(ib < 0 || C[ib].a > ag + 60) ib = ig; let ic = ib > ig ? ext(ib, -1) : -1; if(ic < 0 || C[ic].a > C[ib].a + 45) ic = ib;
    let ab = C[ib].a, ac = C[ic].a, rising = false;
    if(C[ib].h - g[1] < 2.5 || ab - ag < 3){
      // (no crest found: where the fullness beside the labia (body.js P.lcf) stands as high as the labium, the section keeps rising from
      // the cleft out to the thigh with no crest and no crease; the crest and the crease are then put at their usual distances out and
      // the edge runs to a set width, or the strip shrank to a few millimetres there and tore when the legs closed)
      if(C[C.length - 1].h > C[ig].h + 5){ rising = true; ab = arcAtU(C[ig].u + 10, ig); ac = arcAtU(C[ig].u + 24, ig); }
      else { ab = ag + 3; ac = ag + 7; } }
    if(ac - ab < 3) ac = ab + 3;
    let ae = Math.min(C[C.length - 1].a - .5, rising ? Math.max(ac + 6, arcAtU(Math.max(V.P.vulvaEdgeMax || 36, Uend), ig)) : Math.max(ac + 6, edgeArc(ac)));
    // (and no further out than P.vulvaEdgeMax across: where the fullness beside the labia (body.js P.lcf) fills the groove, the first dip
    // past the labium is found far out at some stations and not at all at others, and the edge jumped between them; the standing mesh tore
    // along the step)
    if(typeof process !== 'undefined' && process.env.CHAINDBG && Math.abs(s - +process.env.CHAINDBG) < .2 && sd === 1) console.error(JSON.stringify({ig, ib, ic, ab, ac, ae, ag, gh:g[1], C: C.filter((_, i) => i % 8 === 0).map(c => [+c.a.toFixed(1), +c.u.toFixed(1), +c.h.toFixed(1)])}));
    if(kind === "vulva" && V.P.vulvaEdgeMax){ const aM = arcAtU(V.P.vulvaEdgeMax, ig); if(ae > aM){ ae = Math.max(ab + 8, aM); if(ac > ae - 6) ac = Math.max(ab + 3, ae - 6); } }
    if(kind !== "vulva"){ ae = Math.min(C[C.length - 1].a - .5, Math.max(ab + 10, edgeArc(ab))); ac = ab + (ae - ab)*.4; }
    // (a cap on how far out the edge runs, from the neighbouring stations: see build)
    if(uCap){ const aC = arcAtU(uCap, ig); if(aC < ae){ ae = Math.max(ab + 6, aC); if(ac > ab + (ae - ab)*.5) ac = ab + (ae - ab)*.5; } }
    // (the outer points evenly along the skin from the labium's inner face to the strip's edge: pinned to the crest and the crease their
    // spacing jumped (2 to 7 mm) and the columns' density with it, which showed as a line along each labium in the shading)
    const outer = (V.P.outerLandmarks ? [ag + (ab - ag)*.12, ag + (ab - ag)*.45, ag + (ab - ag)*.78, ab, ab + (ac - ab)*.35, ab + (ac - ab)*.7, ac, ac + (ae - ac)*.15, ac + (ae - ac)*.45, ae]
      : Array.from({length:10}, (_, k) => ag + (ae - ag)*Math.pow((k + 1)/10, 1.1))).map(at);
    return inner.concat(outer); }
  // elsewhere the skin is the body's own: points spread along the section, close together near the midline
  const ae = edgeArc(0);
  const L = V.L, f = s < L.sF ? mix(.06, 1, sst(L.sPC, L.sAV, s)) : s > L.sMg ? mix(.06, 1, sst(L.sAC, L.sAC + 45, s)) : 1;
  const rim = kind === "anus" ? V.anusRim(s) : .9, inA = [0, rim, rim + 1.3, rim + 2.8, rim + 4.4, rim + 6.2, rim + 8.1, rim + 10.2, rim + 12.5].map(a => Math.min(a*f, ae*.45));
  const a8 = inA[8], outA = []; for(let k = 9; k <= 18; k++) outA.push(a8 + (ae - a8)*Math.pow((k - 8)/10, 1.35));
  return inA.concat(outA).map(at); }

// ---- the pockets: the vagina, the anus, the urethral opening, the space under the hood (with the glans) ----
function pockets(V){ const P = V.P, pose = V.pose, ar = pose.ar || 0, push = pose.push || 0, part = pose.part || 0, L = V.L;
  const centre = rim => rim.reduce((a, p) => [a[0] + p[0]/rim.length, a[1] + p[1]/rim.length, a[2] + p[2]/rim.length], [0, 0, 0]);
  const add = (a, v, k) => [a[0] + v[0]*k, a[1] + v[1]*k, a[2] + v[2]*k], dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const rot = (n, t, deg) => { const c = Math.cos(deg*Math.PI/180), s = Math.sin(deg*Math.PI/180); return norm([0, -n[1]*c + t[1]*s, -n[2]*c + t[2]*s]); };
  // the vagina: from the opening the walls run up and back (toward the sacrum); at rest the walls touch (an H in section, wide across),
  // the opening a slit front to back; it lengthens and balloons in its inner two thirds with arousal
  const fO = V.path.frame(0), dC = rot(fO.n, fO.t, -18), e2 = norm([0, -dC[2], dC[1]]), vL = P.vagL*(1 + .3*ar);
  const canal = (rim, i, r) => { const c = centre(rim); if(i < 0) return add(c, dC, vL);
    const p = rim[i], d = vL*Math.pow(r, 1.15), q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], ph = Math.atan2(dot(q, fO.t), q[0]);
    const W = 13 + 3*Math.min(P.parity, 3) + 4*ar*sst(.35, .7, r), g = .3 + 9*ar*sst(.35, .7, r) + 3*push*(1 - sst(.1, .5, r)) + 5*part*(1 - sst(.05, .3, r)), cph = Math.cos(ph), sph = Math.sin(ph);
    const u = W*cph, v = (g + 2.2*Math.pow(cph, 4))*sph*(1 + .08*Math.sin(d*2*Math.PI/3.4)), sec = [c[0] + u, c[1] + e2[1]*v, c[2] + e2[2]*v], k = sst(0, .14, r);
    return add([mix(p[0], sec[0], k), mix(p[1], sec[1], k), mix(p[2], sec[2], k)], dC, d); };
  // the anus: a closed pucker at rest; the canal runs up and forward about 30 mm (toward the navel) to the rectum
  const fA = V.path.frame(L.sA), aD = rot(fA.n, fA.t, 30);
  const anus = (rim, i, r) => { const c = centre(rim); if(i < 0) return add(c, aD, 30); const p = rim[i], k = sst(0, .25, r), sq = 1 + push*.8;
    return add([mix(p[0], c[0], k*.92/sq), mix(p[1], c[1], k*.92/sq), mix(p[2], c[2], k*.92/sq)], aD, 30*r); };
  // the urethral opening: a short pit
  const fU = V.path.frame(L.sU), uD = rot(fU.n, fU.t, -10);
  const meatus = (rim, i, r) => { const c = centre(rim); if(i < 0) return add(c, uD, 4.5); const p = rim[i], k = sst(0, .5, r); return add([mix(p[0], c[0], k*.85), mix(p[1], c[1], k*.85), mix(p[2], c[2], k*.85)], uD, 4.5*r); };
  // under the hood: the glans at the floor of the pocket, its tip toward the vestibule; the roof (inner prepuce) runs back under the
  // hood from its free edge
  const fG = V.path.frame((L.sMg + L.sFr)/2), gl = P.glansL*(1 + .3*ar), gwd = V.gw;
  const clit = (rim, i, r, h) => { const c = centre(rim), toL = p => { const q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; return [q[0], dot(q, fG.t), dot(q, fG.n)]; };
    const toW = q => [c[0] + q[0], c[1] + fG.t[1]*q[1] + fG.n[1]*q[2], c[2] + fG.t[2]*q[1] + fG.n[2]*q[2]];
    const deep = [0, gl*1.1, -1.5]; if(i < 0) return toW(deep);
    const top = h.c1 - h.c0, side = h.r1 - h.r0, p = toL(rim[i]), onBottom = i >= top + side && i < 2*top + side;
    if(onBottom){ const gx = p[0], a = Math.PI*r*.95, R0 = gwd*.5*Math.sqrt(Math.max(.15, 1 - Math.pow(gx/(gwd*.5 + 1.5), 2))), cy = gl*.1, cz = .2;
      return toW([gx*(1 - .25*r), mix(p[1], cy - Math.cos(a)*R0*.2, sst(0, .2, r)) + Math.sin(a*.5)*gl*.9*r, cz + Math.sin(a)*R0*.9 + (1 - sst(0, .3, r))*(p[2] - cz)*.5]); }
    const onTop = i < top; return toW([mix(p[0], p[0]*.5, r), mix(p[1], deep[1], r), mix(p[2], deep[2] + 1.5*(1 - r)*(onTop ? 1 : .3), r)]); };
  return {canal, anus, meatus, clit}; }

// ---- build: the grid, the stations' chains, the surface with its pockets ----
function build(V, res){ res = res || 1; const L = V.L, ST = stationList(L), sc = n => Math.max(1, Math.round(n*res));
  const cols = COLS.map(sc), rows = []; for(let j = 0; j < ST.length - 1; j++){ const a = ST[j].s, b = ST[j + 1].s; rows.push(Math.max(1, Math.round((a - b)/rowStep((a + b)/2)*res))); }
  const rowAt = name => { const j = ST.findIndex(q => q.name === name); let r = 0; for(let i = 0; i < j; i++) r += rows[i]; return r; }, n0 = cols[0];
  const meat = rowAt("meat");
  const Lo = VLOFT.layout({cols, rows, holes:[
    {name:"clit", c:[-n0, n0], r:[rowAt("margin"), rowAt("fren")], rings:sc(10)},
    {name:"meatus", c:[-1, 1], r:[meat - 1, meat + 1], rings:sc(5)},
    {name:"canal", c:[-n0, n0], r:[rowAt("introT"), rowAt("introB")], rings:sc(46)},
    {name:"anus", c:[-n0, n0], r:[rowAt("anT"), rowAt("anB")], rings:sc(16)}]});
  const stations = ST.map(st => ({name:st.name, s:st.s, R:chain(V, st, 1), L:chain(V, st, -1)}));
  // the strip's outer edge must not jump out or in from one station to the next (beside the vestibule it runs past the groin crease,
  // at the hood it stops short of it): each station's edge is held within 1 mm per mm along of its neighbours', and the station is
  // traced again with that cap, so the edge widens gradually
  { const uE = stations.map(q => Math.abs(q.R[q.R.length - 1][0])), cap = uE.slice();
    for(let j = 0; j < cap.length; j++) for(let k = 0; k < cap.length; k++) cap[j] = Math.min(cap[j], uE[k] + (V.P.edgeSlope || 1)*Math.abs(stations[j].s - stations[k].s));
    stations.forEach((q, j) => { if(cap[j] < uE[j] - .3){ const st = ST[j]; q.R = chain(V, st, 1, cap[j]); q.L = chain(V, st, -1, cap[j]); } }); }
  const PK = pockets(V), pos = VLOFT.evaluate(Lo, stations, null, PK);
  // the rows between stations are curves through the stations' points; where the skin is the body's own (everything outside the
  // inner labia, hood and vestibule) they are put back on the body's surface
  const inside = j => isInside(V, ST[Math.min(j, ST.length - 1)]), e = .05;
  for(let r = 0; r < Lo.NR; r++){ const j = Lo.rowSt[r], inn = inside(j) || inside(j + 1) && Lo.rowT[r] > 0;
    for(let c = 0; c < Lo.NC; c++){ const side = Lo.colSide[c], sd = side || 1; if(inn && Lo.colSeg[c] < 9) continue; const v = r*Lo.NC + c; if(!Lo.used[v]) continue;
      const p = [pos[3*v], pos[3*v + 1], pos[3*v + 2]];
      for(let it = 0; it < 8; it++){ const f = V.field(p, sd); if(Math.abs(f) < 2e-3) break; const g = [0, 1, 2].map(k => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return (V.field(a, sd) - V.field(b, sd))/(2*e); });
        if(!side) g[0] = 0; const q = g[0]*g[0] + g[1]*g[1] + g[2]*g[2] || 1; for(let k = 0; k < 3; k++) p[k] -= f*g[k]/q; if(side && sd*p[0] < .02) p[0] = sd*.02; if(!side) p[0] = 0; }
      pos[3*v] = p[0]; pos[3*v + 1] = p[1]; pos[3*v + 2] = p[2]; } }
  // the outer columns (from the outer labium's fullest part out to the thigh, and everything beyond the first few columns where the
  // skin is the body's own) are evened out over the skin: each moves toward the middle of its four grid neighbours, along the surface,
  // and back onto it (this takes out the overlaps where neighbouring stations placed their points differently)
  const proj = (p, sd, n) => { for(let it = 0; it < n; it++){ const f = V.field(p, sd); if(Math.abs(f) < 2e-3) break; const g = [0, 1, 2].map(k => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return (V.field(a, sd) - V.field(b, sd))/(2*e); });
      const q = g[0]*g[0] + g[1]*g[1] + g[2]*g[2] || 1; for(let k = 0; k < 3; k++) p[k] -= f*g[k]/q; if(sd*p[0] < .02) p[0] = sd*.02; } return p; };
  const relax = []; for(let r = 1; r < Lo.NR - 1; r++){ const j = Lo.rowSt[r], inn = inside(j) && (inside(j + 1) || Lo.rowT[r] === 0);
    for(let c = 1; c < Lo.NC - 1; c++){ const side = Lo.colSide[c]; if(!side || Lo.colSeg[c] < (inn ? 12 : 9)) continue; const v = r*Lo.NC + c; if(Lo.used[v]) relax.push([v, side]); } }
  for(let it = 0; it < 10; it++){ const np = new Float32Array(relax.length*3);
    relax.forEach(([v, sd], k) => { const nb = [v - 1, v + 1, v - Lo.NC, v + Lo.NC], m = [0, 0, 0]; for(const w of nb) for(let a = 0; a < 3; a++) m[a] += pos[3*w + a]/4;
      const p = [pos[3*v], pos[3*v + 1], pos[3*v + 2]], q = proj([p[0] + .6*(m[0] - p[0]), p[1] + .6*(m[1] - p[1]), p[2] + .6*(m[2] - p[2])], sd, 4); np.set(q, 3*k); });
    relax.forEach(([v], k) => { pos[3*v] = np[3*k]; pos[3*v + 1] = np[3*k + 1]; pos[3*v + 2] = np[3*k + 2]; }); }
  // the strip's outer edge itself, smoothed along its length on the skin (it is where the thigh and trunk patches start)
  for(const c of [0, Lo.NC - 1]){ const sd = Lo.colSide[c];
    for(let it = 0; it < 40; it++){ const np = new Float32Array(Lo.NR*3);
      for(let r = 1; r < Lo.NR - 1; r++){ const v = r*Lo.NC + c, a = v - Lo.NC, b = v + Lo.NC, q = [0, 1, 2].map(k => pos[3*v + k] + .5*((pos[3*a + k] + pos[3*b + k])/2 - pos[3*v + k])); np.set(proj(q, sd, 4), 3*r); }
      for(let r = 1; r < Lo.NR - 1; r++){ const v = r*Lo.NC + c; pos[3*v] = np[3*r]; pos[3*v + 1] = np[3*r + 1]; pos[3*v + 2] = np[3*r + 2]; } } }
  // and the columns next to it once more, so they follow
  for(let it = 0; it < 6; it++){ const np = new Float32Array(relax.length*3);
    relax.forEach(([v, sd], k) => { const nb = [v - 1, v + 1, v - Lo.NC, v + Lo.NC], m = [0, 0, 0]; for(const w of nb) for(let a = 0; a < 3; a++) m[a] += pos[3*w + a]/4;
      const p = [pos[3*v], pos[3*v + 1], pos[3*v + 2]]; np.set(proj([p[0] + .6*(m[0] - p[0]), p[1] + .6*(m[1] - p[1]), p[2] + .6*(m[2] - p[2])], sd, 4), 3*k); });
    relax.forEach(([v], k) => { pos[3*v] = np[3*k]; pos[3*v + 1] = np[3*k + 1]; pos[3*v + 2] = np[3*k + 2]; }); }
  // the pockets again, from their rims as they now are
  for(const h of Lo.holes){ const f = PK[h.name]; if(!f) continue; const Lr = h.rim.length, rim = h.rim.map(i => [pos[3*i], pos[3*i + 1], pos[3*i + 2]]);
    for(let k = 1; k <= h.rings; k++) for(let i = 0; i < Lr; i++){ const p = f(rim, i, k/h.rings, h), o = 3*(h.v0 + (k - 1)*Lr + i); pos[o] = p[0]; pos[o + 1] = p[1]; pos[o + 2] = p[2]; }
    if(h.pole){ const p = f(rim, -1, 1, h), o = 3*(h.v0 + h.rings*Lr); pos[o] = p[0]; pos[o + 1] = p[1]; pos[o + 2] = p[2]; } }
  return {Lo, ST, stations, pos, rows, cols}; }

return {make, deepPath, landmarks, stationList, chain, pockets, build};
})();
if(typeof module !== "undefined") module.exports = VVULVA;
