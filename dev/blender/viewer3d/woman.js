// A woman for the viewer: her parameters (drawn as the City 15 simulation draws them: vulvaGenes and genGenes), and everything the
// viewer needs to show her: the natural shape, the pose layers (arousal, the outer labia spread, each inner labium pulled aside, the hood
// drawn back, the opening widened), normals for each, her colours at rest and aroused, the mucosa, wetness and thin-tissue masks, her
// hair with its own layers, and the points her fluids hang from. Adults only.
var VWOM = (function(){
const {clamp, ss, rng} = VDEF, NW = VDEF.NW;
const SKIN = ["#f2d3b8", "#e6bd9a", "#d4a07c", "#b98260", "#9a6646", "#7a4c33", "#5c3724"];
const VV_HUE = {pink:["#e39a9e", "#d88c8c", "#b06a64"], rose:["#d67f88", "#c47078", "#a8585c"], coral:["#e39a84", "#cf8670", "#b06a54"], mauve:["#cc8c92", "#b67a80", "#9a6266"], brown:["#b98474", "#a66e60", "#8a5248"], plum:["#b6787c", "#9e666a", "#865256"], umber:["#9a6a5a", "#855848", "#6e4038"]};
const VV_PIG = {pink:"#6a3028", rose:"#5c2a26", coral:"#663220", mauve:"#5c2c30", brown:"#48281a", plum:"#50262e", umber:"#34201a"};
const HAIRC = {black:"#1b1613", darkbrown:"#36261b", brown:"#5a3f2c", auburn:"#77391f", red:"#a2481f", darkblond:"#8a6a3d", blond:"#c7a66a"};
const lin = h => { h = h.replace("#", ""); return [0, 2, 4].map(i => { const c = parseInt(h.substr(i, 2), 16)/255; return c <= .04045 ? c/12.92 : Math.pow((c + .055)/1.055, 2.4); }); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
function pickW(r, o){ let s = 0; for(const k in o) s += o[k]; let z = r()*s; for(const k in o){ z -= o[k]; if(z <= 0) return k; } return Object.keys(o)[0]; }
function randomWoman(seed){
  const r = rng(seed), g = (m, sd) => m + sd*Math.sqrt(-2*Math.log(Math.max(1e-9, r())))*Math.cos(2*Math.PI*r());
  const age = Math.round(clamp(18 + Math.pow(r(), 1.3)*44, 18, 62)), skin = +pickW(r, {0:.17, 1:.24, 2:.21, 3:.14, 4:.11, 5:.08, 6:.05});
  const fam = skin >= 4 ? {brown:.34, plum:.22, mauve:.16, rose:.14, umber:.14} : skin >= 2 ? {rose:.3, coral:.16, mauve:.2, brown:.2, plum:.14} : {pink:.34, rose:.24, coral:.16, mauve:.16, brown:.1};
  const hue = pickW(r, fam), hair = skin >= 4 ? pickW(r, {black:.7, darkbrown:.3}) : pickW(r, {darkbrown:.3, brown:.3, black:.1, darkblond:.12, blond:.08, auburn:.06, red:.04});
  const fq = r(), pq = r(), gq = r(), mq = r(), gs = r();
  const v = {lm:r(), asym:clamp(g(0, .18), -.45, .45), ruf:Math.pow(r(), 1.4), flare:fq < .34 ? "top" : fq < .67 ? "bottom" : "even", wid:clamp(g(1, .2), .6, 1.5),
    hood:clamp(g(1, .25), .4, 1.6), dbl:r() < .35, glans:clamp(g(1, .25), .5, 1.6), pig:r()*.7, per:clamp(g(3.4, .5), 2.2, 4.8), majF:clamp(g(1, .15), .7, 1.35),
    majSh:mq < .28 ? "full" : mq < .5 ? "flat" : mq < .8 ? "avg" : "long", gap:r(), thick:clamp(g(1, .28), .5, 1.7), wr:r(), cleftL:clamp(g(1, .1), .8, 1.22), monsHi:clamp(g(1, .15), .7, 1.35),
    hoodL:clamp(g(1, .22), .55, 1.6), raphe:r(), moles:r() < .4 ? 1 + Math.floor(r()*3) : 0, mseed:Math.floor(r()*1e6), groom:gq < .7 ? "natural" : gq < .9 ? "trim" : "shaved", stub:r(),
    majAsym:clamp(g(0, .06), -.15, .15), gapSh:gs < .2 ? "top" : gs < .36 ? "bottom" : "even", hue, pigPat:pq < .46 ? "edge" : pq < .66 ? "even" : pq < .82 ? "two" : pq < .95 ? "mottle" : "pale",
    majPig:Math.pow(r(), 1.3), majWarm:r(), sg:Array.from({length:20}, () => r())};
  const parity = age < 22 ? (r() < .15 ? 1 : 0) : Math.floor(clamp(g(1.4, 1.1), 0, 4));
  // the vagina's length: the simulation's 7 to 9.5 cm
  return {seed, age, fat:Math.round(clamp(g(27, 6), 16, 42)*10)/10, parity, skin, hair, v, dis:pickW(r, {sticky:.45, stretchy:.2, creamy:.35}), len:Math.round(70 + r()*25)};
}
const ZOFIA = {name:"Zofia Weber", age:37, fat:25.8, parity:2, skin:2, hair:"darkbrown", dis:"sticky", len:80, v:{lm:.0955, asym:.0085, ruf:.728, flare:"top", wid:1.23, hood:.855, dbl:true, glans:.5, pig:.29, per:3.73, majF:.706, majSh:"flat", gap:.866, thick:1.2, wr:.112, cleftL:1.056, monsHi:1.073, hoodL:.669, raphe:.759, moles:3, mseed:132253, groom:"natural", stub:.48, majAsym:-.028, gapSh:"top", hue:"mauve", pigPat:"pale", pig:.29, majPig:.107, majWarm:.634, sg:[.867, .748, .721, .848, .01, .196, .126, .881, .329, .384, .648, .599, .429, .92, .304, .991, .972, .079, .593, .705]}};
function describe(P){ const V = P.v, lmW = (5 + V.lm*31)*V.wid/19*12.5;
  return [`${lmW < 9 ? "small" : lmW < 18 ? "medium" : "long"} inner labia (${(lmW/25.4).toFixed(2).replace(/^0/, "")} in)${Math.abs(V.asym) > .15 ? `, the ${V.asym > 0 ? "right" : "left"} longer` : ""}${V.ruf > .55 ? ", ruffled" : V.ruf < .15 ? ", smooth-edged" : ""}`,
    `${V.hood*V.hoodL > 1.25 ? "a long hood" : V.hood*V.hoodL < .7 ? "a small hood" : "hood"}${V.dbl ? ", double" : ""}`, `${V.majSh} outer labia${V.gap > .6 ? `, parted${V.gapSh !== "even" ? ` at the ${V.gapSh}` : ""}` : ""}`,
    V.hue, `vagina ${(P.len/25.4).toFixed(1)} in`, V.groom === "natural" ? "natural hair" : V.groom === "trim" ? "trimmed" : "shaved", ...(P.parity ? [`${P.parity} birth${P.parity > 1 ? "s" : ""}`] : [])].join(" · "); }
function complete(P){ P.skinHex = SKIN[P.skin]; P.hue = VV_HUE[P.v.hue]; P.pig = VV_PIG[P.v.hue]; P.an = "#3a1a14"; return P; }
// ---- everything the viewer needs for one woman ----
function build(P, T, B, Mr){ complete(P); const nv = T.nv, CH0 = VDEF.CH0, V = P.v;
  // the raw positions are kept: each layer recomputes only the parts it moves, takes the rest from them, then relaxes the seams the same way
  const Mb = VDEF.model(P, CH0, false), raw = new Float32Array(nv*3); VDEF.deform(T, B, Mr, Mb, raw); const base = VDEF.relax(T, B, raw.slice()), nb = VDEF.normals(T, base, new Float32Array(nv*3));
  const layers = {}, models = {};
  for(const c of VDEF.CHN){ const M = models[c] = VDEF.model(P, Object.assign({}, CH0, {[c]:1}), false), p = new Float32Array(nv*3); VDEF.deform(T, B, Mr, M, p, VDEF.maskOf(c), raw); VDEF.relax(T, B, p);
    const n = VDEF.normals(T, p, new Float32Array(nv*3)); for(let i = 0; i < nv*3; i++){ p[i] -= base[i]; n[i] -= nb[i]; } layers[c] = {d:p, n}; }
  // ---- colours and masks ----
  const skin = lin(P.skinHex), hue = P.hue.map(lin), pigC = lin(P.pig), dark = lin("#5a3426"), warm = lin("#8a4a30"), atro = Mb.atro, vskin = mix(skin, mix(dark, warm, V.majWarm), .22 + V.majPig*.35);
  const pal = ar => { let lipBase = mix(mix(hue[1], hue[0], .35), lin("#8c3a48"), .4*ar); lipBase = mix(lipBase, lin("#e2b4ae"), .3*atro); let mucC = mix(mix(hue[0], lin("#c25a5e"), .25), lin("#a83a44"), .3*ar); mucC = mix(mucC, lin("#e0b2ac"), .35*atro);
    return {lipBase, mucC, glans:mix(hue[0], lin("#d0707a"), .4 + .25*ar), hood:mix(mix(lipBase, vskin, .22), lin("#9a4a52"), .15*ar)}; };
  const P0 = pal(0), PA = pal(1), pigE = {edge:1, even:.4, two:.75, mottle:.55, pale:-.35}[V.pigPat] ?? .5, lipEdge = pigE > 0 ? pigC : mix(hue[0], lin("#e8c0b8"), .6);
  const mr = rng((V.mseed || 1) + 99), moles = Array.from({length:V.moles || 0}, () => { let mx = mr()*80 - 40; const my = Mb.yP + mr()*(60 - Mb.yP); if(Math.abs(mx) < 10) mx += 15*Math.sign(mx || 1); return [mx, my]; });
  const C0 = new Float32Array(nv*3), CA = new Float32Array(nv*3), MU = new Float32Array(nv), W0 = new Float32Array(nv), WA = new Float32Array(nv), TH = new Float32Array(nv), DP = new Float32Array(nv);
  const lipsR = Mr.lips;
  for(let v = 0; v < nv; v++){ const x = base[3*v], y = base[3*v + 1], z = base[3*v + 2]; let c0 = [0, 0, 0], ca = [0, 0, 0], muc = 0, lipness = 0, thin = 0;
    for(let k = 0; k < 3; k++){ const w = T.w[3*v + k]; if(w <= 0) continue; const p = T.part[3*v + k], o = 9*v + 3*k, bi = B.BI[3*v + k]; let a0, aa, m = 0;
      if(p === 0){ let c = skin; const gen = Math.exp(-Math.pow(x/45, 2))*ss(Mb.yAn - 20, Mb.yAn, y)*ss(70, 30, y); c = mix(c, vskin, gen*.9); c = mix(c, mix(vskin, dark, .35), Math.exp(-Math.pow(x/20, 2))*clamp((Mb.yP - y)/30, 0, 1)*.7);
        const dA = Math.hypot(x, y - Mb.yAn); c = mix(c, mix(vskin, lin(P.an), .6), Math.exp(-Math.pow(dA/7, 2))*.7); for(const [mx, my] of moles) c = mix(c, lin("#3a2216"), Math.exp(-Math.pow(((x - mx)**2 + (y - my)**2)/1.44, 2))*.9);
        // the moist floor (the vestibule) runs from the fourchette up to just under the clitoris; beside and above the hood the floor of
        // the cleft is ordinary skin (the interlabial sulci)
        const sp = Mb.sepE(y)[0], tr = Math.exp(-Math.pow(x/(sp + 1.2), 2))*ss(Mb.yP - 4, Mb.yP + 4, y)*ss(Mb.yG + 2, Mb.yG - 4, y);
        if(z < Mb.floorF(x, y) + 1.6 && tr > .3){ a0 = P0.mucC; aa = PA.mucC; m = 1; } else { a0 = c; aa = c; } }
      else if(p === 1 || p === 2){ const wq = (bi % (NW + 1))/NW, s = p === 1 ? -1 : 1, F = lipsR[p - 1].F, nx = F[9*bi + 6], inner = Math.sign(B.BA[o + 2] || 1)*nx*s < 0, e = clamp((Math.abs(pigE)*V.pig*1.4 + .08)*Math.pow(wq, 1.4), 0, 1);
        a0 = mix(P0.lipBase, lipEdge, e); aa = mix(PA.lipBase, lipEdge, e*.8); m = inner && wq < .45 ? 1 - wq/.45*.5 : 0; lipness += w; thin += w*clamp((wq - .25)*1.6, 0, 1); }
      else if(p === 7){ a0 = P0.glans; aa = PA.glans; m = 1; }
      else if(p === 10){ const dep = B.BA[o], cap = bi === 1, dd = clamp(dep/18, 0, 1); m = 1; DP[v] += w*clamp((cap ? 85 : dep)/30, 0, 1);
        a0 = cap ? mix(P0.mucC, lin("#d88a90"), .5) : mix(mix(P0.mucC, lin("#9a3038"), .55*dd), lin("#5a1a20"), .3*dd); aa = cap ? mix(PA.mucC, lin("#c86a74"), .5) : mix(mix(PA.mucC, lin("#8a2430"), .55*dd), lin("#4a1218"), .3*dd); }
      // the hood is skin over the clitoris: pinker near the glans, the colour of the skin around it toward the commissure above
      else { a0 = P0.hood; aa = PA.hood; if(p === 5 || p === 6) thin += w*.45*(1 - ss(Mb.yG + 6, Mb.yA, y));
        if(p >= 3 && p <= 6){ const k = .8*ss(Mb.yG + 3, Mb.yA - 4, y); a0 = mix(a0, vskin, k); aa = mix(aa, vskin, k*.8); } }
      for(let q = 0; q < 3; q++){ c0[q] += w*a0[q]; ca[q] += w*aa[q]; } muc += w*m; }
    C0.set(c0, 3*v); CA.set(ca, 3*v); MU[v] = clamp(muc, 0, 1); W0[v] = clamp(muc*.32*(1 - .5*atro), 0, 1); WA[v] = clamp(muc*.95*(1 - .4*atro) + lipness*.55, 0, 1); TH[v] = clamp(thin, 0, 1); }
  // ---- hair: curly and close on the mons and the outer labia, thinning onto the perineum, none in the cleft; each config gives its layer ----
  const hair = {pts:[], col:[], layers:{}}, HC = lin(HAIRC[P.hair] || HAIRC.darkbrown), grey = atro*.5 + (P.age > 40 ? (P.age - 40)/60 : 0), hr = rng((V.mseed || 1) + 7);
  { const nH = V.groom === "natural" ? 5200 : V.groom === "trim" ? 4200 : 3200, yA = Mb.yA, yP = Mb.yP, yAn = Mb.yAn, gap = V.gap; let got = 0; const roots = [];
    for(let tries = 0; tries < nH*4 && got < nH; tries++){ const px = hr()*120 - 60, py = yAn - 10 + hr()*(86 - (yAn - 10)); let d = Math.exp(-Math.pow(px/50, 4))*(py > yA - 5 ? clamp((75 - py)/10, 0, 1)*clamp(1 - Math.pow(Math.abs(px)/(50 - (py - yA)*.25), 4), 0, 1) : 1);
      const inCl = ss(yP - 12, yP - 2, py)*ss(yA + 6, yA - 2, py); d *= 1 - inCl*(1 - Math.pow(clamp((Math.abs(px) - (4.5 + gap*4))/5, 0, 1), 1.5));
      d *= 1 - ss(yP + 4, yP - 10, py)*(.88 - .3*clamp((Math.abs(px) - 8)/15, 0, 1)*clamp((py - yAn)/20, 0, 1)); d *= clamp(1 - (Math.abs(px) - Mb.xf + 3)/7, 0, 1)*(Math.hypot(px, py - yAn) < 6 ? 0 : 1)*(1 - inCl*clamp(1 - (Math.abs(px) - 6)/8, 0, .75));
      if(hr() > d) continue; got++;
      const L = V.groom === "natural" ? 16 + hr()*24 : V.groom === "trim" ? 4 + hr()*5 : .4 + (V.stub || .5)*1.6*hr(), K = V.groom === "shaved" ? 3 : 14;
      // the lie of the hair: down and in over the mons, down and out over the outer labia, toward the anus on the perineum; neighbouring
      // hairs share it (a slow field), each hair a little off it
      const fl = .55*Math.sin(px*.085 + py*.047 + V.sg[12]*6) + .35*Math.sin(px*.031 - py*.073 + V.sg[13]*6);
      const a0 = Math.atan2(py > yA ? -1 : -.6, py > yA ? -Math.sign(px)*.25 : Math.sign(px)*.55) + fl + (hr() - .5)*.6;
      roots.push({px, py, dx:Math.cos(a0), dy:Math.sin(a0), L, K, cr:.7 + hr()*1.1, pitch:4 + hr()*4.5, ph0:hr()*6.28, lift:.12 + hr()*.2, bend:(hr() - .5)*1.6});
      // a hair's colour: its own shade, a little lighter or darker; grey hairs come with age
      const sh = .82 + hr()*.36; hair.col.push(hr() < grey ? mix(HC, [.55, .55, .55], .8) : HC.map(c => c*sh)); }
    const strands = (M, ref) => roots.map(h => { const pts = [];
      // a hair's root moves with the skin: the outer labia part, and the body flattens and swells
      let ox = 0; if(ref){ const sr = ref.sepE(h.py)[0], sn = M.sepE(h.py)[0], ax = Math.abs(h.px); ox = ax < sr ? h.px*(sn/sr - 1) : Math.sign(h.px)*(sn - sr)*(1 - ss(sr + 2*ref.wM, ref.xf, ax)); }
      // the shaft arcs (it bends as it grows) and coils loosely: a helix whose axis follows the arc, lifting off the skin and lying back
      let cx = h.px + ox, cy = h.py, ang = Math.atan2(h.dy, h.dx); const ds = h.L/(h.K - 1);
      for(let k = 0; k < h.K; k++){ const t = k/(h.K - 1), s_ = h.L*t, tu = s_/h.pitch*2*Math.PI + h.ph0, g = Math.min(1, t*3)*(h.K === 3 ? 0 : 1), ux = Math.cos(ang), uy = Math.sin(ang);
        const bx = cx - uy*h.cr*Math.sin(tu)*g, by = cy + ux*h.cr*Math.sin(tu)*g;
        pts.push([bx, by, VDEF.hgAt(M.HG, bx, by) + .25 + s_*h.lift*(1 - t*.6) + h.cr*.5*(1 - Math.cos(tu))*g]); cx += ux*ds*.8; cy += uy*ds*.8; ang += h.bend/(h.K - 1); } return pts; });
    hair.pts = strands(Mb, null); for(const c of ["ar", "spread"]) hair.layers[c] = strands(models[c], Mb); }
  // ---- where fluids hang: the lower rim of the opening, a run down the fourchette, beads on the inner labia, a strand across ----
  const anchors = {rim:[], run:[], beads:[], strand:null}; { let best = []; const lipsI = [[], []];
    for(let v = 0; v < nv; v++){ const p = T.part[3*v], o = 9*v, bi = B.BI[3*v];
      if(p === 10 && bi === 0){ const dep = B.BA[o], ph = B.BA[o + 1]; if(dep > .2 && dep < 2.5) best.push([Math.abs(ph - Math.PI/2) + Math.abs(dep - 1)*.2, v, ph]); }
      if((p === 1 || p === 2) && T.w[3*v] > .9){ const wq = (bi % (NW + 1))/NW, t = Math.floor(bi/(NW + 1))/199, s = p === 1 ? -1 : 1, nx = lipsR[p - 1].F[9*bi + 6]; if(Math.sign(B.BA[o + 2] || 1)*nx*s < 0 && wq > .3 && wq < .7 && t > .25 && t < .8) lipsI[p - 1].push([v, t, wq]); } }
    best.sort((a, b) => a[0] - b[0]); anchors.rim = best.slice(0, 1).map(b => b[1]); anchors.cream = best.filter(b => Math.abs(b[2] - Math.PI/2) > .35 && Math.abs(b[2] - Math.PI/2) < .9).slice(0, 3).map(b => b[1]);
    for(let i = 0; i < 6; i++){ const L = lipsI[i % 2]; if(L.length) anchors.beads.push(L[Math.floor(hr()*L.length)][0]); }
    const pickT = (L, t0) => L.reduce((b, e) => !b || Math.abs(e[1] - t0) + Math.abs(e[2] - .45) < Math.abs(b[1] - t0) + Math.abs(b[2] - .45) ? e : b, null); const a = pickT(lipsI[0], .62), b = pickT(lipsI[1], .6); if(a && b) anchors.strand = [a[0], b[0]];
    const run = []; for(let v = 0; v < nv; v++) if(T.part[3*v] === 0 && T.w[3*v] > .95){ const x = base[3*v], y = base[3*v + 1]; if(Math.abs(x) < 1.2 && y < Mb.yF + 1 && y > Mb.yF - 12) run.push([y, v]); }
    run.sort((p, q) => q[0] - p[0]); for(let i = 0; i < run.length; i += Math.max(1, Math.floor(run.length/12))) anchors.run.push(run[i][1]); }
  return {P, base, nb, layers, C0, CA, MU, W0, WA, TH, DP, hair, anchors, land:{yA:Mb.yA, yG:Mb.yG, yI:Mb.yI, yF:Mb.yF, yAn:Mb.yAn}, floorAt:Mb.floorF, lipReach:Mb.lmW*.8};
}
return {randomWoman, describe, build, complete, ZOFIA, HAIRC, SKIN, VV_HUE};
})();
