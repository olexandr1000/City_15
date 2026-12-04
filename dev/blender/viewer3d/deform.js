// The deformer: a woman's parameters and a pose move the template's parts, and every vertex follows the parts it belongs to.
// The anatomy is the same as the offline builder (vulva3d_template.py) and the 2D system's vulvaGenes, in millimetres. Each part has a
// frame that can be rebuilt for any parameters: the body surface (pelvis, mons, outer labia, cleft, floor, perineum, anus); each inner
// labium as a sheet (along, across) that rises from the floor, leans out, droops and ruffles; the prepuce folds and the frenulum as
// lines; the hood and its outer fold as surfaces wrapped over the glans; the glans; the vaginal canal (depth, angle round, radius
// relative to the wall). A pose is a set of channels: arousal, the outer labia spread, each inner labium pulled aside, the hood drawn
// back, the opening widened; they are what touch will drive. Arousal follows Masters and Johnson: the inner labia swell two to three
// times and darken, the glans swells, the hood draws back, the outer labia flatten and part, the inner two thirds of the canal balloon
// and lengthen, the outer third swells (the orgasmic platform), the walls lubricate.
var VDEF = (function(){
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (e0, e1, x) => { const t = clamp((x - e0)/(e1 - e0), 0, 1); return t*t*(3 - 2*t); };
function rng(seed){ let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const CH0 = {ar:0, spread:0, pullL:0, pullR:0, hoodBack:0, open:0}, CHN = ["ar", "spread", "pullL", "pullR", "hoodBack", "open"];
// the outer labia's length envelope: full along the cleft, closing with zero slope at both ends (no crease where they end)
const env01 = t => { const u = Math.max(0, Math.sin(Math.PI*t)); return Math.pow(u*u*(3 - 2*u), .6); };
const sminJ = (a, b, k) => { const h = clamp(.5 + .5*(b - a)/k, 0, 1); return b*(1 - h) + a*h - k*h*(1 - h); };
const NT = 200, NW = 40, NHT = 90, NHA = 40, NL = 120;
const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]], nrm = a => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/n, a[1]/n, a[2]/n]; };
// ---- the anatomy for a woman and a pose ----
function model(P, ch, tpl){
  const V = P.v, sg = V.sg, R = rng(V.mseed), ar = ch.ar || 0, atro = P.age >= 51 ? Math.min(1, (P.age - 49)/10) : 0;
  const REL = Array.from({length:10}, () => [R()*Math.PI, .25 + R()*.65, R()*6.3]), RC = REL.map(r => Math.cos(r[0])*r[1]), RS = REL.map(r => Math.sin(r[0])*r[1]), RP = REL.map(r => r[2]);
  const fatF = clamp(.6 + (P.fat - 15)/25, .5, 1.4), cl = V.cleftL;
  const yA = 40, Lh = (10 + 12*V.hood*V.hoodL)*cl, yG = yA - 6 - Lh, rG = (2.5*V.glans*1.15 + .8)*(1 + .3*ar)*(1 - .15*atro);
  const yU = yG - 26*cl, yI = yU - 13*cl, yF = yI - 11*cl, yP = yF - 4, yAn = yF - V.per*10;
  const lmW = (5 + V.lm*31)*V.wid/19*12.5*(1 + .15*ar)*(1 - .3*atro), thick = 1.05*V.thick*(1 + .9*ar)*(1 - .25*atro);
  const majA = 13.5*V.majF*{full:1.25, flat:.72, avg:1, long:.95}[V.majSh]*Math.max(.8, fatF)*(1 - .2*ar)*(1 - .2*atro);
  const gap = V.gap, gapT = V.gapSh === "top" ? 1.4 : V.gapSh === "bottom" ? .7 : 1, xf = 41 + 5*fatF, wM = 11*(.8 + .25*fatF), sepAdd = 1.5*ar + 5.5*(ch.spread || 0);
  const sepE = y => { const e = env01(clamp((y - (yP - 12))/((yA + 12) - (yP - 12)), 0, 1)); return [(1.8 + gap*5.5 + sepAdd)*(1 + (gapT - 1)*clamp((y - (yA + yP)/2)/((yA - yP)/2), -1, 1))*e + .7, e]; };
  const monK = 15*V.monsHi*fatF;
  const base0 = (x, y) => { const ax = x < 0 ? -x : x, a1 = (y + 10)/130, a2 = Math.max(0, (ax - xf)/30), a3 = (ax - xf)/4.5, bt = ss(yP - 2, yP - 40, y), cx = sminJ(ax/35, 1.6, .4), m1 = (y - 68)/34, m2 = x/52;
    return -a1*a1*12 + a2*a2*20 - 2.2*Math.exp(-a3*a3)*ss(yAn - 10, yP, y) + (bt > 0 ? 11*Math.pow(bt, 1.2)*cx*cx : 0) + monK*Math.exp(-m1*m1 - m2*m2); };
  const floorOf = (b0, y) => { const q = (y - yI)/12; return b0 - (.9 + 3.6*ss(yA + 2, yA - 16, y)) - 2*Math.exp(-q*q); }, floorF = (x, y) => floorOf(base0(x, y), y);
  const ycA = (yA + yP)/2, yhA = (yA - yP)/2, yE0 = yP - 12, yE1 = yA + 12, sep0 = 1.8 + gap*5.5 + sepAdd;
  const Hb = (x, y) => { const z0 = base0(x, y), env = env01(clamp((y - yE0)/(yE1 - yE0), 0, 1)), sp = sep0*(1 + (gapT - 1)*clamp((y - ycA)/yhA, -1, 1))*env + .7; let maj = 0;
    for(const s of [-1, 1]){ const asy = 1 + s*V.majAsym, xc = s*(sp + wM), u = (x - xc)/wM, q = s*(x - xc) < 0 ? Math.max(0, 1 - (u*1.25)**2) : Math.max(0, 1 - u*u), inner = q*q; maj = Math.max(maj, majA*asy*inner*env); }
    const cE = ss(yP - 4, yP + 4, y)*ss(yA + 6, yA - 4, y), xq = x/(sp + 1.2), tr = cE > 0 ? Math.exp(-xq*xq)*cE : 0; let z = tr > 0 ? (z0 + maj)*(1 - tr) + floorOf(z0, y)*tr : z0 + maj;
    if(x > -5 && x < 5){ const rx = x/.9; z += .35*V.raphe*Math.exp(-rx*rx)*ss(yAn + 5, yAn + 9, y)*ss(yP, yP - 4, y); }
    const dy = y - yAn; if(x > -22 && x < 22 && dy > -22 && dy < 22){ const dA = Math.sqrt(x*x + dy*dy), aA = Math.atan2(dy, x), fold = Math.cos(aA*11 + 1.3 + .6*Math.sin(aA*3 + sg[3]*6)), q1 = dA/5.5, q2 = (dA - 4.2)/2.8, q3 = dA/1.1;
      z += -3.5*Math.exp(-q1*q1) + .3*fold*Math.exp(-q2*q2)*Math.min(1, dA/1.5) - 2.2*Math.exp(-q3*q3); }
    // (the skin's fine relief is baked into the template and drawn by the skin shader: no need to vary it here)
    return z; };
  // the body surface on a millimetre grid (deltas between poses are taken on it, so the template is reproduced exactly)
  let HGc = null; const HGget = () => { if(HGc) return HGc; const G = {x0:-64.5, y0:-108.5, s:1.25, nx:104, ny:150, h:new Float32Array(104*150)}; for(let j = 0; j < G.ny; j++) for(let i = 0; i < G.nx; i++) G.h[i + G.nx*j] = Hb(G.x0 + i*G.s, G.y0 + j*G.s); return HGc = G; };
  // inner labia
  const lips = [-1, 1].map(s => { const k0 = s < 0 ? 0 : 1, pull = s < 0 ? (ch.pullL || 0) : (ch.pullR || 0), Pp = new Float32Array(NT*(NW + 1)*3), Rr = new Float32Array(NT*(NW + 1));
    const pk = {top:.32, bottom:.68, even:.5}[V.flare] || .5, yT = yG + 2.5, yB = yF + 3, a = 1 + s*V.asym*.6, ruf = V.ruf*(.65 + sg[8 + k0]*.7);
    for(let i = 0; i < NT; i++){ const t = i/(NT - 1), y = yT - t*(yT - yB), uu = t < pk ? t/(2*pk) : .5 + (t - pk)/(2*(1 - pk)), lenv = Math.pow(Math.max(0, Math.sin(Math.PI*uu)), .75);
      const wob = ruf*.18*Math.sin(t*Math.PI*(4 + ruf*8) + s*1.3 + V.asym*5) + .06*Math.sin(t*47.3 + sg[4 + k0]*40)*Math.sin(t*19.7 + sg[6 + k0]*30);
      const W = Math.max(lmW*a*lenv*(1 + wob), .6) + .9*Math.max(0, 1 - t/.12), sp = sepE(y)[0], xb = s*(2.0 + 1.6*lenv + .6*Math.sin(t*Math.PI*3 + sg[10 + k0]*6)*ruf + sp*.22 + 2.6*pull*lenv);
      let px = xb, py = y, pz = floorF(xb, y) + .2; const st = W/NW;
      for(let j = 0; j <= NW; j++){ const w = j/NW, al = (.22 + .55*w)*(1 + .35*ar)*(.8 + .4*lenv) + .95*pull*w, be = -(.08 + W/45)*w*(1 - .6*pull), sa = Math.sin(al), ca = Math.cos(al);
        const rw = ruf*.95*Math.sin(t*Math.PI*(4 + ruf*8) + s*1.3)*w*w*lenv, n = i*(NW + 1) + j;
        Pp[3*n] = px + s*ca*rw; Pp[3*n + 1] = py; Pp[3*n + 2] = pz - sa*rw; Rr[n] = thick*(1 - .48*w)*(.6 + .4*lenv) + .3;
        const dl = Math.hypot(sa, be, ca); px += s*sa/dl*st; py += be/dl*st; pz += ca/dl*st; } }
    return grid(Pp, Rr, NT, NW + 1, s); });
  // the prepuce folds and the frenulum, as lines with a radius
  const zG = floorF(0, yG) + .9 + rG*.8, hb = ch.hoodBack || 0;
  const prep = [-1, 1].map(s => { const pull = s < 0 ? (ch.pullL || 0) : (ch.pullR || 0), Pp = new Float32Array(NL*3), Rr = new Float32Array(NL);
    for(let i = 0; i < NL; i++){ const f = i/(NL - 1), yy = yG + 2.5 + (yA - 3 - (yG + 2.5))*f + 3*hb*(1 - f), tq = clamp((yA + 1 - yy)/(yA + 1 - yG), 0, 1), xx = s*(1.5 + rG*.75*tq + 1.3 + .6*V.hood + .6*pull);
      Pp[3*i] = xx; Pp[3*i + 1] = yy; Pp[3*i + 2] = floorF(xx, yy) + .5; Rr[i] = (1.15*(1 - .55*f) + .35)*(1 + .4*ar); } return line(Pp, Rr, NL); });
  const A0 = [0, yA + 1, floorF(0, yA + 1) + .9], A1 = [0, yG + rG*(.25 + .7*ar) + 4.5*hb, zG + .25 + .4*hb], dbl = V.dbl ? 1 : 0;
  const hoodG = (Rm, thm, t0, t1) => { const Pp = new Float32Array(NHT*NHA*3), Rr = new Float32Array(NHT*NHA);
    for(let i = 0; i < NHT; i++){ const t2 = t0 + (t1 - t0)*i/(NHT - 1), Rh = 1.5 + rG*.75*clamp(t2, 0, 1) + Rm;
      for(let j = 0; j < NHA; j++){ const th = -thm + 2*thm*j/(NHA - 1), rpl = 1 + .012*Math.sin(t2*23 + th*2.3 + sg[1]*6), n = i*NHA + j;
        Pp[3*n] = A0[0] + (A1[0] - A0[0])*t2 + Rh*rpl*1.45*Math.sin(th); Pp[3*n + 1] = A0[1] + (A1[1] - A0[1])*t2; Pp[3*n + 2] = A0[2] + (A1[2] - A0[2])*t2 + Rh*rpl*(Math.cos(th) - .25*Math.sin(th)**2); Rr[n] = Rh; } }
    return grid(Pp, Rr, NHT, NHA, 1); };
  const hood = hoodG(.45, 1.45, 0, 1.12), hood2 = hoodG(.45 + .6*(tpl ? 1 : dbl), 1.3, .25, .92);
  const fren = [-1, 1].map(s => { const pull = s < 0 ? (ch.pullL || 0) : (ch.pullR || 0), a = [s*.9, yG - rG*.8, zG - rG*.75], b = [s*(2.7 + 1.6*pull), yG - 7, floorF(s*2.7, yG - 7) + .4], Pp = new Float32Array(NL*3), Rr = new Float32Array(NL).fill(.62);
    for(let i = 0; i < NL; i++){ const f = i/(NL - 1); for(let k = 0; k < 3; k++) Pp[3*i + k] = a[k] + (b[k] - a[k])*f; } return line(Pp, Rr, NL); });
  // the canal: from the introitus inward and back; length her own (lengthening with arousal)
  const O = [0, yI, floorF(0, yI) + 1], dC = nrm([0, -.45, -1]), e2 = nrm([0, dC[2], -dC[1]]), LT = 85, L = tpl ? LT : (P.len || 80)*(1 + .3*ar), op = ch.open || 0, par = Math.min(3, P.parity || 0);
  const tplAB = dep => { const fl = 1.3*Math.exp(-Math.max(dep, 0)/2.2); return [4.5 + 2.0*ss(2, 10, dep) + fl, 7.0 - .5*ss(2, 10, dep) + fl*.6]; };
  // the cross-section at a depth: at the introitus a sagittal slit between the labia; deeper the collapsed transverse H (anterior and
  // posterior walls touching, the lateral sulci open); transverse rugae on both walls, the anterior column over the urethra
  const sect = (d, ph) => { const cph = Math.cos(ph), sph = Math.sin(ph), zi = 1 - ss(4, 13, d), fl = 1.3*Math.exp(-Math.max(d, 0)/2.2);
    const ai = .7 + 7.5*op + 1.0*ar + fl*(.6 + op), bi = 5.6 + 1.2*ar + 2.5*op + fl*.6;
    let Wc = 11.5*(1 + .25*ar*ss(L*.33, L*.66, d)) + 2*op*(1 - ss(10, 30, d)); Wc *= 1 - .15*ar*(1 - ss(L*.2, L*.38, d));
    const g = .35 + 7*ar*ss(L*.33, L*.66, d) + 4*op*(1 - ss(8, 25, d)), sul = 2.2;
    let u = zi*ai*cph + (1 - zi)*Wc*cph, v = zi*bi*sph + (1 - zi)*(g + sul*Math.pow(cph, 4))*sph;
    // rugae: transverse ridges about a millimetre high and 3 to 4 mm apart, each wandering a little across the wall; lower after births
    // and after the menopause (thinner epithelium), smoothed out as arousal stretches the wall
    const hR = (.55 + .5*(1 - atro))*(1 - .25*par/3)*ss(3, 9, d)*(1 - ss(L*.7, L, d))*(1 - .65*ar), wav = Math.sin(d*2*Math.PI/3.4 + .9*Math.sin(ph*2.3 + d*.21));
    v += hR*wav*sph*Math.abs(sph); u *= 1 + .04*hR*Math.sin(d*2*Math.PI/3.4 + 1);
    if(v < 0) v *= 1 - .45*Math.exp(-Math.pow((ph + Math.PI/2)/.4, 2))*ss(6, 15, d)*(1 - ss(L*.45, L*.65, d));
    return [u, v]; };
  // the vault and the cervix: the portio protrudes about a centimetre into the vault with the external os at its centre (round before
  // births, a transverse slit after); the fornices round it, the posterior one deepest
  const cervix = (rho, ph) => { const cph = Math.cos(ph), sph = Math.sin(ph), Rc = 12 + 1.5*par/3, inner = 1 - ss(.6, .85, rho);
    const sv = sect(L, ph), u = inner*Rc*rho/.75*cph + (1 - inner)*sv[0]*rho, v = inner*Rc*rho/.75*sph + (1 - inner)*sv[1]*rho;
    const hgt = 10*Math.pow(Math.cos(Math.min(rho/.75, 1)*Math.PI/2), .8), os = par ? Math.exp(-(Math.pow(rho*cph/.16, 2) + Math.pow(rho*sph/.045, 2))) : Math.exp(-Math.pow(rho/.07, 2));
    return [u, v, L - hgt + 2.4*os + 3*ss(.75, 1, rho)*(sph > 0 ? 1.5 : 1)]; };
  return {P, ch, tpl, Hb, floorF, sepE, get HG(){ return HGget(); }, lips, prep, hood, hood2, fren, glans:{c:[0, yG, zG], r:[rG, rG*1.05, rG*.85]}, canal:{O, dC, e2, L, LT, tplAB, sect, cervix},
    land:[Math.min(-92, yAn - 14), yAn - 10, yAn, yP, yF, yI, yU, yG, yA, 76], sepL:(() => { const L = new Float32Array(801); for(let i = 0; i <= 800; i++) L[i] = sepE(-120 + i*.25)[0]; return L; })(), wM, xf, yA, yG, yU, yI, yF, yP, yAn, lmW, rG, dbl, atro, ar};
}
// frames on a grid surface (along, across, normal) and on a line (along, two across)
function grid(Pp, Rr, ni, nj, s){ const F = new Float32Array(ni*nj*9), g = (i, j) => { i = clamp(i, 0, ni - 1); j = clamp(j, 0, nj - 1); const n = 3*(i*nj + j); return [Pp[n], Pp[n + 1], Pp[n + 2]]; };
  for(let i = 0; i < ni; i++) for(let j = 0; j < nj; j++){ const a = g(i + 1, j), b = g(i - 1, j), c = g(i, j + 1), d = g(i, j - 1);
    let T = nrm([a[0] - b[0], a[1] - b[1], a[2] - b[2]]), W = nrm([c[0] - d[0], c[1] - d[1], c[2] - d[2]]), N = nrm(cross(T, W)); W = cross(N, T); const n = 9*(i*nj + j); F.set(T, n); F.set(W, n + 3); F.set(N, n + 6); }
  return {P:Pp, R:Rr, F, ni, nj}; }
function line(Pp, Rr, n){ const F = new Float32Array(n*9);
  for(let i = 0; i < n; i++){ const a = Math.min(n - 1, i + 1), b = Math.max(0, i - 1), T = nrm([Pp[3*a] - Pp[3*b], Pp[3*a + 1] - Pp[3*b + 1], Pp[3*a + 2] - Pp[3*b + 2]]); let U = nrm(cross(cross(T, [0, 0, 1]), T)); if(!isFinite(U[0])) U = [0, 1, 0]; const S = cross(T, U); F.set(T, 9*i); F.set(S, 9*i + 3); F.set(U, 9*i + 6); }
  return {P:Pp, R:Rr, F, ni:n, nj:1}; }
// the body's height from its grid, by Catmull-Rom (smooth in value and slope: linear interpolation leaves a faint crease at every
// grid line, which the skin's highlights show as stripes)
const cr4 = (p0, p1, p2, p3, t) => p1 + .5*t*(p2 - p0 + t*(2*p0 - 5*p1 + 4*p2 - p3 + t*(3*(p1 - p2) + p3 - p0)));
const hgAt = (HG, x, y) => { const fx = clamp((x - HG.x0)/HG.s, 1, HG.nx - 2.001), fy = clamp((y - HG.y0)/HG.s, 1, HG.ny - 2.001), i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j, h = HG.h, n = HG.nx;
  const row = jj => { const o = jj*n + i; return cr4(h[o - 1], h[o], h[o + 1], h[o + 2], a); };
  return cr4(row(j - 1), row(j), row(j + 1), row(j + 2), b); };
const SURF = (M, p) => p === 1 ? M.lips[0] : p === 2 ? M.lips[1] : p === 3 ? M.prep[0] : p === 4 ? M.prep[1] : p === 5 ? M.hood : p === 6 ? M.hood2 : p === 8 ? M.fren[0] : p === 9 ? M.fren[1] : null;
// ---- binding: for each vertex and each of its parts, the coordinates on that part in the template ----
function bind(T, M){ const nv = T.nv, BI = new Int32Array(nv*3).fill(-1), BA = new Float32Array(nv*9);
  // a spatial hash of each surface's nodes for the nearest-node search
  const hashes = {};
  const hashOf = (p, S) => { if(hashes[p]) return hashes[p]; const n = S.ni*S.nj, cs = 1, map = new Map();
    for(let q = 0; q < n; q++){ const k = Math.floor(S.P[3*q]/cs) + "," + Math.floor(S.P[3*q + 1]/cs) + "," + Math.floor(S.P[3*q + 2]/cs); let a = map.get(k); if(!a) map.set(k, a = []); a.push(q); }
    return hashes[p] = {map, cs}; };
  const nearest = (p, S, x, y, z) => { const H = hashOf(p, S), cx = Math.floor(x/H.cs), cy = Math.floor(y/H.cs), cz = Math.floor(z/H.cs); let best = -1, bd = 1e9;
    for(let r = 1; r <= 4 && best < 0; r++) for(let a = -r; a <= r; a++) for(let b = -r; b <= r; b++) for(let c = -r; c <= r; c++){ const L = H.map.get((cx + a) + "," + (cy + b) + "," + (cz + c)); if(!L) continue;
      for(const q of L){ const d = (S.P[3*q] - x)**2 + (S.P[3*q + 1] - y)**2 + (S.P[3*q + 2] - z)**2; if(d < bd){ bd = d; best = q; } } }
    if(best < 0) for(let q = 0; q < S.ni*S.nj; q++){ const d = (S.P[3*q] - x)**2 + (S.P[3*q + 1] - y)**2 + (S.P[3*q + 2] - z)**2; if(d < bd){ bd = d; best = q; } }
    return best; };
  const C = M.canal;
  for(let v = 0; v < nv; v++){ const x = T.pos[3*v], y = T.pos[3*v + 1], z = T.pos[3*v + 2];
    for(let k = 0; k < 3; k++){ const w = T.w[3*v + k]; if(w <= 0) continue; const p = T.part[3*v + k], o = 9*v + 3*k;
      if(p === 0){ BI[3*v + k] = 0; BA[o] = x; BA[o + 1] = y; BA[o + 2] = z - hgAt(M.HG, x, y); }
      else if(p === 7){ BI[3*v + k] = 0; const g = M.glans; BA[o] = (x - g.c[0])/g.r[0]; BA[o + 1] = (y - g.c[1])/g.r[1]; BA[o + 2] = (z - g.c[2])/g.r[2]; }
      else if(p === 10){ const qx = x - C.O[0], qy = y - C.O[1], qz = z - C.O[2], dep = qy*C.dC[1] + qz*C.dC[2], u = qx, vv = qy*C.e2[1] + qz*C.e2[2], [a, b] = C.tplAB(dep);
        BI[3*v + k] = dep > C.LT - 2.5 ? 1 : 0; BA[o] = dep; BA[o + 1] = Math.atan2(vv/b, u/a); BA[o + 2] = Math.hypot(u/a, vv/b); }
      else { const S = SURF(M, p), q = nearest(p, S, x, y, z), dx = x - S.P[3*q], dy = y - S.P[3*q + 1], dz = z - S.P[3*q + 2], F = S.F, f = 9*q;
        BI[3*v + k] = q; BA[o] = dx*F[f] + dy*F[f + 1] + dz*F[f + 2]; BA[o + 1] = dx*F[f + 3] + dy*F[f + 4] + dz*F[f + 5]; BA[o + 2] = dx*F[f + 6] + dy*F[f + 7] + dz*F[f + 8]; } } }
  // ---- the seams: where parts meet (the floor round the opening, the inner labia's roots, the hood's sides) the vertices are bound to
  // more than one part, and the parts can move apart; the skin there is relaxed between them, so it follows both without tearing ----
  const I = T.idx, deg = new Uint32Array(nv + 1); for(let f = 0; f < I.length; f++) deg[I[f] + 1] += 2;
  for(let v = 0; v < nv; v++) deg[v + 1] += deg[v]; const adj = new Uint32Array(deg[nv]), fill = deg.slice(0, nv);
  for(let f = 0; f < I.length; f += 3) for(let e = 0; e < 3; e++){ const a = I[f + e], b = I[f + (e + 1)%3]; adj[fill[a]++] = b; adj[fill[b]++] = a; }
  const free = new Uint8Array(nv), RINGS = 8; let front = [];
  for(let v = 0; v < nv; v++) if(T.w[3*v] < .995){ free[v] = 1; front.push(v); }
  const soft = v => T.part[3*v] === 0 || (T.part[3*v] === 10 && BA[9*v] < 2.5);
  for(let r = 0; r < RINGS; r++){ const nf = []; for(const v of front) for(let j = deg[v]; j < deg[v + 1]; j++){ const u = adj[j]; if(!free[u] && soft(u)){ free[u] = 1; nf.push(u); } } front = nf; }
  const zone = []; for(let v = 0; v < nv; v++) if(free[v]) zone.push(v);
  // the template's own offset from its neighbours' mean (its curvature), kept so relaxing leaves the template's shape as it is
  const lap = new Float32Array(nv*3); for(const v of zone){ const j0 = deg[v], j1 = deg[v + 1], k = 1/(j1 - j0); for(let c = 0; c < 3; c++){ let m = 0; for(let j = j0; j < j1; j++) m += T.pos[3*adj[j] + c]; lap[3*v + c] = m*k - T.pos[3*v + c]; } }
  return {BI, BA, deg, adj, lap, zone:Uint32Array.from(zone)}; }
// relax the seams: the displacement from the template is made smooth (harmonic) over the seam zone, held by the parts around it
// (successive over-relaxation: each sweep overshoots the neighbours' mean a little, which reaches the smooth answer in far fewer sweeps)
function relax(T, B, P, iters, om){ const {deg, adj, zone} = B, X = T.pos, n = iters || 18, w = om || 1.75;
  for(let it = 0; it < n; it++) for(let z = 0; z < zone.length; z++){ const v = zone[z], j0 = deg[v], j1 = deg[v + 1], o = 3*v; let dx = 0, dy = 0, dz = 0;
    for(let j = j0; j < j1; j++){ const u = 3*adj[j]; dx += P[u]; dy += P[u + 1]; dz += P[u + 2]; }
    // (the template's own shape is smooth across the seams, so relaxing the positions' offsets from it is relaxing the positions minus
    // the template's local mean offset, which is the same for every pose and woman)
    const k = 1/(j1 - j0), tx = dx*k - B.lap[o], ty = dy*k - B.lap[o + 1], tz = dz*k - B.lap[o + 2];
    P[o] += w*(tx - P[o]); P[o + 1] += w*(ty - P[o + 1]); P[o + 2] += w*(tz - P[o + 2]); }
  return P; }
// ---- deformation: each vertex to the weighted positions its parts give it ----
const sepAt = (M, y) => { const f = clamp((y + 120)*4, 0, 799.999), i = Math.floor(f), a = f - i; return M.sepL[i]*(1 - a) + M.sepL[i + 1]*a; };
function lmap(Ls, Ld, y){ for(let i = 0; i < Ls.length - 1; i++) if(y <= Ls[i + 1] || i === Ls.length - 2){ const t = (y - Ls[i])/((Ls[i + 1] - Ls[i]) || 1); return Ld[i] + (Ld[i + 1] - Ld[i])*t; } return y; }
function deform(T, B, Mr, M, out, mask, base){ const nv = T.nv, C = M.canal, Cr = Mr.canal;
  for(let v = 0; v < nv; v++){ let X = 0, Y = 0, Z = 0;
    if(mask && !(mask[T.part[3*v]] || (T.w[3*v + 1] > 0 && mask[T.part[3*v + 1]]) || (T.w[3*v + 2] > 0 && mask[T.part[3*v + 2]]))){ out[3*v] = base[3*v]; out[3*v + 1] = base[3*v + 1]; out[3*v + 2] = base[3*v + 2]; continue; }
    for(let k = 0; k < 3; k++){ const w = T.w[3*v + k]; if(w <= 0) continue; const p = T.part[3*v + k], o = 9*v + 3*k, bi = B.BI[3*v + k]; let px, py, pz;
      if(p === 0){ const x = B.BA[o], y = B.BA[o + 1], z = B.BA[o + 2], y2 = lmap(Mr.land, M.land, y), sr = sepAt(Mr, y), sn = sepAt(M, y2), ax = Math.abs(x);
        // the cleft widens or narrows: the floor stretches across, the outer labia move as a whole, the thighs stay
        const x2 = ax < sr ? x*sn/sr : x + Math.sign(x)*(sn - sr)*(1 - ss(sr + 2*Mr.wM, Mr.xf, ax));
        px = x2; py = y2; pz = z + hgAt(M.HG, x2, y2); }
      else if(p === 7){ const g = M.glans; px = g.c[0] + B.BA[o]*g.r[0]; py = g.c[1] + B.BA[o + 1]*g.r[1]; pz = g.c[2] + B.BA[o + 2]*g.r[2]; }
      else if(p === 10){ const dep = B.BA[o], ph = B.BA[o + 1], rho = B.BA[o + 2];
        if(bi === 1){ const c = C.cervix(Math.min(rho, 1.2), ph), d = c[2]; px = C.O[0] + c[0]; py = C.O[1] + C.dC[1]*d + C.e2[1]*c[1]; pz = C.O[2] + C.dC[2]*d + C.e2[2]*c[1]; }
        else { const d = dep < 0 ? dep : dep*C.L/Cr.LT, s2 = C.sect(Math.max(d, 0), ph), r = rho; px = C.O[0] + s2[0]*r; py = C.O[1] + C.dC[1]*d + C.e2[1]*s2[1]*r; pz = C.O[2] + C.dC[2]*d + C.e2[2]*s2[1]*r; } }
      else { const S = SURF(M, p), Sr = SURF(Mr, p), q = bi, F = S.F, f = 9*q, rr = S.R[q]/(Sr.R[q] || 1), lip = p === 1 || p === 2, edge = lip && (q % (NW + 1)) === NW;
        let a = B.BA[o], b = B.BA[o + 1], c = B.BA[o + 2];
        // thickness: what lies off the sheet (its faces, its rounded edge) scales with the tissue's thickness here
        if(lip){ c *= rr; if(edge && b > 0) b *= rr; } else if(p === 3 || p === 4 || p === 8 || p === 9){ b *= rr; c *= rr; } else if(p === 6 && !M.dbl){ c *= .35; }
        px = S.P[3*q] + a*F[f] + b*F[f + 3] + c*F[f + 6]; py = S.P[3*q + 1] + a*F[f + 1] + b*F[f + 4] + c*F[f + 7]; pz = S.P[3*q + 2] + a*F[f + 2] + b*F[f + 5] + c*F[f + 8]; }
      X += w*px; Y += w*py; Z += w*pz; }
    out[3*v] = X; out[3*v + 1] = Y; out[3*v + 2] = Z; }
  return out; }
function normals(T, P, out){ out.fill(0); const I = T.idx;
  for(let f = 0; f < I.length; f += 3){ const a = 3*I[f], b = 3*I[f + 1], c = 3*I[f + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx; for(const q of [a, b, c]){ out[q] += nx; out[q + 1] += ny; out[q + 2] += nz; } }
  for(let i = 0; i < out.length; i += 3){ const n = Math.hypot(out[i], out[i + 1], out[i + 2]) || 1; out[i] /= n; out[i + 1] /= n; out[i + 2] /= n; } return out; }
const MASK = {ar:null, spread:[0, 1, 2], pullL:[1, 3, 8], pullR:[2, 4, 9], hoodBack:[3, 4, 5, 6], open:[10]};
const maskOf = c => { if(!MASK[c]) return null; const m = new Uint8Array(11); for(const p of MASK[c]) m[p] = 1; return m; };
return {model, bind, deform, relax, normals, hgAt, CH0, CHN, NW, rng, clamp, ss, maskOf};
})();
