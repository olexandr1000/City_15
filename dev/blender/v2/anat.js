// The anatomy on the loft: a woman's traits and a pose make the stations (cross-sections) and the pockets.
// Frame (mm): x across (viewer's right in the exam view), y anterior (along the cleft toward the clitoris and mons), z out of the
// vestibule (toward the examiner; inferior on a standing woman). Origin: the centre of the vaginal opening at rest.
// Measurements used (adult means; see dev/blender/REFERENCE3D.md): inner labia 42-60 mm long, about 15 mm wide (median; right-skewed,
// 5-50), meeting in the midline at rest in most women and visible between closed outer labia in about half; glans about 5 mm wide;
// clitoris to urethral opening 23-28 mm; outer labia about 80 mm long and 25 mm wide; fourchette to the centre of the anus about 38 mm;
// vagina about 63 mm at rest, 26 mm wide at the opening, longer and ballooned when aroused; cervix 30-40 x 25-30 mm.
var VANAT = (function(){
"use strict";
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (e0, e1, x) => { const t = clamp((x - e0)/(e1 - e0), 0, 1); return t*t*(3 - 2*t); }, mix = (a, b, t) => a + (b - a)*t;
// (the seed is mixed first and the first draws thrown away: a plain xorshift started from a small seed gives nearly the same first
// numbers for neighbouring seeds, which made every random woman from seeds 1-12 eighteen years old)
function rng(seed){ let s = Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0; s = Math.imul(s ^ (s >>> 13), 0xc2b2ae35) >>> 0 || 1;
  const f = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; for(let k = 0; k < 8; k++) f(); return f; }
// ---- the grid: control segments across (per side, midline outward) and rows between stations ----
// control points per side: 0 midline, 1 rim (edge of an opening, or a point just off the midline), 2 Hart's line (base of the inner
// labium's inner face), 3-4 inner face, 5 free edge, 6-7 outer face, 8 interlabial groove, 9-10 outer labium's inner face, 11 its crest,
// 12 its outer slope, 13 groin crease, 14-16 inner thigh
const COLS = [3, 5, 4, 5, 4, 4, 5, 4, 4, 6, 8, 8, 7, 8, 10, 12];
// stations from the lower abdomen over the mons and the vulva, across the perineum and the anus, up the cleft
const ST = ["abd0", "abd1", "monsU", "mons", "monsL", "comm", "hoodU", "hoodM", "margin", "fren", "meat", "introT", "introM", "introB", "fourch", "perin", "avF", "anus", "avB", "cleft1", "cleft2", "sacr"];
const ROWS = [10, 10, 12, 10, 8, 8, 8, 8, 6, 8, 6, 12, 12, 5, 12, 8, 8, 8, 10, 10, 12];
function grid(res){ const r = res || 1, sc = a => a.map(n => Math.max(1, Math.round(n*r)));
  const cols = sc(COLS), rows = sc(ROWS), rowAt = name => { let s = 0; for(let j = 0; j < ST.indexOf(name); j++) s += rows[j]; return s; }, n0 = cols[0];
  const meat = rowAt("meat");
  return VLOFT.layout({cols, rows, holes:[
    {name:"clit", c:[-n0, n0], r:[rowAt("margin"), rowAt("fren")], rings:Math.round(10*r)},
    {name:"meatus", c:[-1, 1], r:[meat - 1, meat + 1], rings:Math.round(5*r)},
    {name:"canal", c:[-n0, n0], r:[rowAt("introT"), rowAt("introB")], rings:Math.round(46*r)},
    {name:"anus", c:[-n0, n0], r:[rowAt("avF"), rowAt("avB")], rings:Math.round(16*r)}]}); }

// ---- traits: a random adult woman, from the published distributions ----
function randomWoman(seed){ const R = rng(seed), g = (m, sd) => m + sd*Math.sqrt(-2*Math.log(Math.max(1e-9, R())))*Math.cos(2*Math.PI*R()), ln = (med, s) => med*Math.exp(g(0, s));
  const age = Math.round(clamp(18 + Math.pow(R(), 1.25)*50, 18, 70)), parity = age < 22 ? (R() < .15 ? 1 : 0) : Math.floor(clamp(g(1.5, 1.1), 0, 4)), fat = Math.round(clamp(g(29, 6.5), 16, 46)*10)/10;
  const sh = R(), lmShape = sh < .4 ? "ant" : sh < .75 ? "mid" : sh < .87 ? "post" : "even";
  return {seed, age, parity, fat,
    lmL:clamp(g(52, 14) - (age - 35)*.25 + parity*2, 18, 95),                // inner labia length (frenulum to fourchette)
    lmW:clamp(ln(15, .43)*(1 + .06*parity) - (age > 52 ? 3 : 0), 5, 50),     // width, base to free edge (log-normal, median 15)
    lmShape, lmAsym:R() < .38 ? g(0, 4) + .6 : g(0, 1), lmRuf:clamp(g(.4, .22), 0, 1), lmThick:clamp(g(3.2, .7), 2, 5),
    hoodL:clamp(g(21, 6), 9, 40), hoodCover:clamp(g(.65, .25), 0, 1), dbl:R() < .3, glansW:clamp(g(5, 1.4), 3, 10), glansL:clamp(g(5.8, 1.5), 3, 11),
    clitUr:clamp(g(25, 6), 15, 45), urIntro:clamp(g(7, 2), 3, 14), introL:clamp(g(17, 3), 11, 26) + parity*1.5, perL:clamp(g(26, 7), 14, 50) + parity*1.5,
    majW:clamp(g(25, 4.5), 17, 34), majF:clamp(g(1, .15), .7, 1.35), monsF:clamp(g(1, .15), .7, 1.4), majGap:clamp(g(.25, .25), 0, 1),
    vagL:clamp(g(66, 11), 45, 95), cleftD:clamp(g(1, .15), .7, 1.4), glute:clamp(g(1, .08), .82, 1.18), mseed:Math.floor(R()*1e6),
    ...hymenGenes(R, g, age, parity),
    // uterus tipped forward in about four women in five (the cervix then points back into the posterior fornix); the cervix about
    // 2.5 cm across before childbirth, about 3 cm after; the urethra 3-4.5 cm; the anal canal about 3 cm in a woman
    uterus:R() < .8 ? "av" : "rv", cxD:parity ? clamp(g(29, 2.5), 24, 36) : clamp(g(25, 2), 20, 30), cxTilt:clamp(g(22, 7), 8, 40),
    urL:clamp(g(38, 4), 30, 48), meatL:clamp(g(2.2, .5), 1.3, 3.5), papH:clamp(g(.7, .25), .2, 1.4), anL:clamp(g(28, 4), 20, 38), anFold:clamp(g(.55, .2), .2, 1)}; }
// the hymen by her history. Before any intercourse it is crescentic (about half), annular (about a third) or fimbriated (a fringed,
// redundant edge); after intercourse it is often unchanged, sometimes notched or cleft in its back half (4 to 8 o'clock); after a vaginal
// birth only small tags remain (carunculae myrtiformes). Thinner and narrower after the menopause, when oestrogen falls.
// (births by caesarean leave the hymen and the cervix's opening as they were: about one birth in four here)
function hymenGenes(R, g, age, parity){ const hx = parity > 0 || R() < clamp(.6 + .05*(age - 18), .6, .95), t = R(), base = t < .55 ? "crescentic" : t < .9 ? "annular" : "fimbriated";
  let vb = 0; for(let k = 0; k < parity; k++) if(R() < .75) vb++;
  const meno = age > 52 ? .75 : 1, hyNotch = [];
  if(hx && !vb && R() < .45){ const n = R() < .7 ? 1 : 2; for(let j = 0; j < n; j++) hyNotch.push([clamp(g(6, 1.2), 4, 8), clamp(g(.6, .3), .25, 1), clamp(g(14, 5), 6, 30)]); }
  return {hx:hx ? 1 : 0, vb, hyType:vb ? "remnants" : base, hyW:clamp(g(2.5, .8), 1, 4.5)*meno, hyT:clamp(g(1.3, .3), .7, 2.2)*meno, hyNotch,
    hyFimb:base === "fimbriated" ? clamp(g(.35, .1), .15, .6) : clamp(g(.12, .06), 0, .3)}; }
const REF = {seed:1, age:30, parity:0, fat:27, lmL:50, lmW:15, lmShape:"mid", lmAsym:0, lmRuf:.35, lmThick:3.2, hoodL:21, hoodCover:.7, dbl:false, glansW:5, glansL:6,
  clitUr:25, urIntro:7, introL:17, perL:26, majW:25, majF:1, monsF:1, majGap:.2, vagL:66, cleftD:1, glute:1, mseed:1,
  hx:1, vb:0, hyType:"crescentic", hyW:2.5, hyT:1.3, hyNotch:[], hyFimb:.12, uterus:"av", cxD:25, cxTilt:22, urL:38, meatL:2.2, papH:.7, anL:28, anFold:.55};

// ---- stations for a woman in a pose ----
// pose: {legs:0 together .. 1 exam (hips flexed and abducted), push:0..1 bearing down, part:0..1 hands parting, ar:0..1 arousal}
function stations(P, pose){
  const fatK = clamp((P.fat - 16)/24, 0, 1.3), ar = pose.ar || 0, legs = pose.legs || 0, push = pose.push || 0, part = pose.part || 0;
  // landmarks along the cleft (y)
  const yIt = P.introL/2, yIb = -P.introL/2, yU = yIt + P.urIntro, yG = yU + P.clitUr, gl = P.glansL*(1 + .3*ar), gw = P.glansW*(1 + .3*ar);
  const yFr = yG - gl*.55 - 1.2, yMg = yG - gl*(.5 - .9*(1 - P.hoodCover)) + gl*.5*(1 - P.hoodCover)*0, yAC = yG + P.hoodL*.85, yF = yIb - 2.5;
  const yAV = yF - P.perL, yAn = yAV - 8, yPC = yF - 8;
  // the inner labia run from the frenulum (just under the glans) to the fourchette; their width along that length by her shape
  const lmTop = yFr + 2, lmBot = yF + 1, lmLen = lmTop - lmBot;
  const lmEnv = y => { const t = clamp((lmTop - y)/lmLen, 0, 1), pk = {ant:.3, mid:.5, post:.72, even:.5}[P.lmShape], u = t < pk ? t/(2*pk) : .5 + (t - pk)/(2*(1 - pk));
    return Math.pow(Math.max(0, Math.sin(Math.PI*u)), P.lmShape === "even" ? .4 : .8); };
  // outer labia: their fullness along their length (zero at the commissures), and their height over the vestibule floor
  const majEnv = y => Math.pow(Math.max(0, Math.sin(Math.PI*clamp((y - yPC + 6)/(yAC + 4 - yPC + 6), 0, 1))), .55);
  const majH0 = (9 + 9*fatK)*P.majF*(1 - .25*legs)*(1 - .15*ar), majWd = P.majW*(.85 + .3*fatK);
  // a station's frame: the midline point, its outward normal in the y-z plane, and the tangent
  const S = [];
  const add = (name, y, z, prof) => S.push({name, M:[0, y, z], prof});
  // the midline: the skin's path in the y-z plane, from the abdomen over the mons, along the floor of the cleft, round the anus, up the
  // cleft between the buttocks (in the exam position the pelvis tilts and the thighs swing up and out; bearing down pushes the
  // perineum and the opening out)
  const hoodZ = 3.2 + gw*.55 + 1.2, desc = push*(9 + 5*Math.min(P.parity, 3));
  const monsT = (14 + 12*fatK)*P.monsF;
  add("abd0", 72 + monsT*.3, -150, "mons"); add("abd1", 74 + monsT*.4, -105, "mons"); add("monsU", 78 + monsT*.8, -62, "mons"); add("mons", 74 + monsT*.75, -24, "mons");
  add("monsL", yAC + 12 + monsT*.25, -2 + majH0*.4, "monsL"); add("comm", yAC, 4 + majH0*.5, "comm");
  add("hoodU", mix(yAC, yMg, .35), hoodZ + 1.2, "hood"); add("hoodM", mix(yAC, yMg, .7), hoodZ, "hood"); add("margin", yMg, hoodZ - .6, "margin"); add("fren", yFr, .9, "fren");
  add("meat", yU, .35, "vest"); add("introT", yIt, desc*.5, "intro"); add("introM", 0, desc*.6, "intro"); add("introB", yIb, desc*.55, "intro"); add("fourch", yF, .4 + desc*.5, "vestB");
  add("perin", (yF + yAV)/2, 2.5 + desc*.8, "perin"); add("avF", yAV, 1 + desc*.7, "anusE"); add("anus", yAn, -1.5 + desc*.6, "anus"); add("avB", yAn - 8, 1 + desc*.4, "anusE");
  add("cleft1", yAn - 20, -6 - 8*(1 - legs), "cleft"); add("cleft2", yAn - 30, -34, "cleft"); add("sacr", yAn - 36, -80, "cleft");
  // normals from the midline path
  for(let j = 0; j < S.length; j++){ const a = S[Math.max(0, j - 1)].M, b = S[Math.min(S.length - 1, j + 1)].M, ty = b[1] - a[1], tz = b[2] - a[2], tl = Math.hypot(ty, tz) || 1;
    S[j].t = [0, ty/tl, tz/tl]; S[j].n = [0, -tz/tl, ty/tl]; if(S[j].n[2] < 0 && j > 4 && j < 18) S[j].n = S[j].n.map(v => -v); }
  // keep normals pointing out of the body: in the vulva they point +z; on the mons +y; in the cleft -y
  for(const s of S){ const c = s.M[1] > 60 ? [0, 1, 0] : s.M[1] < -55 && s.M[2] < -3 ? [0, -1, 0] : [0, 0, 1]; if(s.n[1]*c[1] + s.n[2]*c[2] < 0){ s.n = s.n.map(v => -v); } }
  // ---- the profile of one side at one station, as [X across, Z out along the normal, T along the path] ----
  const asym = s => 1 + s*P.lmAsym/Math.max(8, P.lmW)*.5;
  function vulvaProfile(st, s){ const y = st.M[1], env = lmEnv(y), mE = majEnv(y);
    // the vestibule floor: its half-width to Hart's line; the opening's rim (a closed slit at rest, gaping when bearing down or parted)
    const intro = clamp((yIt + 1 - y)/2, 0, 1)*clamp((y - yIb + 1)/2, 0, 1), rimX = .25 + intro*(push*(5 + 2*Math.min(P.parity, 3)) + part*7 + ar*1.5)*Math.sqrt(Math.max(0, 1 - Math.pow(y/(P.introL/2 + 1), 2)));
    const hart = 5.5 + 1.5*ar + 4*part + rimX*.4 + 2*intro;
    // the inner labium: a blade from its base, standing up and leaning in to meet the other one at rest; parted, drawn out and down
    const lw = Math.max(.6, P.lmW*env*asym(s)*(1 + .9*ar)), lt = P.lmThick*(1 + 1.2*ar)*(.55 + .45*env) + .3, base = hart + lt*.5;
    const majH = majH0*mE + 1.5, contact = majH*.72;
    // how far it stands proud of the closed outer labia (and so droops outward, more when long)
    const prot = Math.max(0, lw - contact), lean = 1 - part, droop = clamp(prot/18, 0, 1)*1.1 + part*1.3;
    // the blade's centre line: up from the base, in toward the midline, then (if it protrudes) out over the outer labium
    const tipIn = Math.max(lt*.35 + .25, base*(1 - .92*lean)), upH = Math.min(lw, contact);
    const B = f => { // f along the blade 0..1
      const h = lw*f; if(h <= upH){ const k = h/Math.max(upH, .01); return [mix(base, tipIn, Math.pow(k, .8)), .4 + h*(1 - .25*part)]; }
      const e = h - upH; return [tipIn + e*Math.sin(droop), .4 + upH*(1 - .25*part) + e*Math.cos(droop)]; };
    const thick = f => lt*(1 - .55*f)*(1 - .25*Math.max(0, f - .85)/.15);
    const Bn = f => { const a = B(Math.max(0, f - .02)), b = B(Math.min(1, f + .02)), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz/l, -dx/l]; }; // toward the outer side
    const face = (f, side) => { const c = B(f), n = Bn(f), t = thick(f)*.5*side; return [c[0] + n[0]*t, c[1] + n[1]*t]; };
    const edge = (() => { const c = B(1), a = B(.96), dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz) || 1; return [c[0] + dx/l*thick(1)*.45, c[1] + dz/l*thick(1)*.45]; })();
    // the outer labium: from the groove up its inner face to the crest and down its outer slope to the groin crease
    const lat = face(.3, 1), sul = [Math.max(base + lt*.5 + 1.6, lat[0] + 1.2), .8], gapX = (.2 + P.majGap*2.5)*(1 - .5*Math.min(1, prot/6)) + legs*(2 + 4*P.majGap) + part*10 + push*2;
    // their inner faces meet (or nearly) over the inner labia at rest, or press on the inner labia where these stand proud
    const lmOut = prot > 0 ? face(Math.min(1, upH/lw + .02), 1)[0] + .35 : 0, cX = Math.max(gapX, lmOut);
    const crestX = cX + majWd*.42 + legs*4, crest = [crestX, majH], m1 = [mix(sul[0], cX, .4), majH*.32], m2 = [cX, contact];
    const slope = [crestX + majWd*.45, majH*.62], groin = [crestX + majWd*.95, majH*.18 - 1.5];
    return [[0, 0], [rimX, 0], [hart, .35], face(.3, -1), face(.75, -1), edge, face(.75, 1), lat, sul, m1, m2, crest, slope, groin]; }
  // a flat layout: the same number of points spread over a smooth surface (where the folds fade out)
  const flatSpread = (xs, zf) => xs.map(x => [x, zf(x)]);
  function profile(st, s){ const y = st.M[1], kind = st.prof; let pts;
    if(kind === "intro" || kind === "vest" || kind === "fren" || kind === "vestB"){ pts = vulvaProfile(st, s); }
    else if(kind === "margin"){ // the hood's free edge over the glans, its sides coming down to the inner labia
      const v = vulvaProfile(st, s), w = gw*.5 + 1.6; pts = v.map((p, k) => k === 0 ? [0, 0] : k === 1 ? [w, -1.2] : k === 2 ? [w + 1.2, -2.4] : p); }
    else if(kind === "hood" || kind === "comm"){ // the hood's ridge (the clitoral body under its skin) with the outer labia closing over it
      const v = vulvaProfile(st, s), hw = gw*.5 + 2.4 + (P.dbl ? 1.2 : 0), cm = kind === "comm" ? 1 : 0, mE = majEnv(y), majH = majH0*mE + 1.5;
      pts = [[0, 0], [hw*.35, -.25], [hw*.7, -1], [hw, -2.4], [hw + .5, -4], [hw + 1.1 + (P.dbl ? .8 : 0), -4.6 + (P.dbl ? 1.4 : 0)], [hw + 1.6, -5], [hw + 2.2, -5.4], [hw + 3, -5.6]].map((p, k) => [p[0], p[1]*(1 - cm*.7)]);
      const off = st.M[2]; // the outer labium's points are measured from the vestibule floor: shift them to this station's midline height
      for(let k = 9; k < v.length; k++) pts.push([Math.max(v[k][0], pts[pts.length - 1][0] + .8), v[k][1] - off]); }
    else if(kind === "monsL" || kind === "mons"){ const xs = [0, .8, 1.8, 3, 4.4, 6, 7.8, 9.8, 12, 14.5, 17.5, 21, 26, 32, 40]; pts = flatSpread(xs, x => -x*x/(kind === "mons" ? 260 : 120)); }
    else if(kind === "perin"){ const xs = [0, .6, 1.4, 2.4, 3.6, 5, 6.6, 8.4, 10.4, 12.6, 15, 17.6, 20.5, 24, 29]; pts = flatSpread(xs, x => x*x/(70 - 30*legs) - .3*Math.exp(-x*x/1.5)); }
    else if(kind === "anusE" || kind === "anus"){ const rim = kind === "anus" ? 1.2 + push*2.5 : .8, xs = [0, rim, rim + 1.2, rim + 2.6, rim + 4.2, rim + 6, rim + 8, rim + 10.2, rim + 12.6, rim + 15.2, rim + 18, rim + 21, rim + 24.5, rim + 28.5, rim + 33];
      const dpt = (22 + 18*fatK)*P.cleftD*(1 - .65*legs); pts = flatSpread(xs, x => x <= rim ? 0 : dpt*Math.pow(ss(rim, rim + 30, x), 1.15) - 1.2*Math.exp(-Math.pow((x - rim - 3)/3, 2))); }
    else { const dpt = (34 + 22*fatK)*P.cleftD*(1 - .5*legs), xs = [0, .5, 1.2, 2.2, 3.5, 5, 6.8, 8.8, 11, 13.5, 16.5, 20, 24, 29, 35]; pts = flatSpread(xs, x => dpt*ss(0, 30, x)); }
    // the thigh (or buttock) beyond the groin crease: three more points, swung by the pose
    const g = pts[pts.length - 1], tz = y > 45 ? 0 : 1, thighOut = 34 - 14*fatK; // legs together: the inner thighs run out toward the knees and almost meet
    const tg = [[g[0] + 5 - 3*tz*(1 - legs), g[1] + 10*tz*(1 - legs) + 4], [g[0] + 2 + legs*30, g[1] + 32*(1 - legs) + legs*6], [g[0] + 8 + legs*55, g[1] + 70*(1 - legs) + legs*4]];
    if(tz === 0){ tg[0] = [g[0] + 8, g[1] - 2]; tg[1] = [g[0] + 18, g[1] - 6]; tg[2] = [g[0] + 30, g[1] - 12]; }
    void thighOut;
    return pts.concat(tg).slice(0, 17).map(p => [p[0], p[1], p[2] || 0]); }
  // to 3D
  return S.map(st => { const out = {name:st.name}; for(const [side, sg] of [["L", -1], ["R", 1]]){ const pr = profile(st, sg);
      out[side] = pr.map(p => [sg*p[0], st.M[1] + st.n[1]*p[1] + st.t[1]*p[2], st.M[2] + st.n[2]*p[1] + st.t[2]*p[2]]); }
    return out; });
}
// ---- pockets ----
function pockets(P, pose, L){
  const ar = pose.ar || 0, push = pose.push || 0, part = pose.part || 0;
  const centre = rim => rim.reduce((a, p) => [a[0] + p[0]/rim.length, a[1] + p[1]/rim.length, a[2] + p[2]/rim.length], [0, 0, 0]);
  // the vagina: from the opening the walls run up and back (toward the sacrum); at rest the walls touch (an H in section), the
  // opening a slit; it lengthens and balloons in its inner two thirds with arousal; the cervix at the end (round os before births)
  const dC = (() => { const v = [0, -.45, -1], l = Math.hypot(...v); return v.map(x => x/l); })(), e2 = [0, -dC[2], dC[1]];
  const vL = P.vagL*(1 + .3*ar);
  const canal = (rim, i, r, h) => { const c = centre(rim); if(i < 0) return [c[0] + dC[0]*vL, c[1] + dC[1]*vL, c[2] + dC[2]*vL];
    const p = rim[i], d = vL*Math.pow(r, 1.15), ph = Math.atan2((p[1] - c[1]), p[0] - c[0]);
    // the section: at depth the transverse H (walls apposed, the lateral sulci open), ballooning when aroused
    const W = 13 + 3*Math.min(P.parity, 3) + 4*ar*ss(.35, .7, r), g = .3 + 9*ar*ss(.35, .7, r) + 3*push*(1 - ss(.1, .5, r)) + 5*part*(1 - ss(.05, .3, r)), cph = Math.cos(ph), sph = Math.sin(ph);
    const u = W*cph, v = (g + 2.2*Math.pow(cph, 4))*sph*(1 + .08*Math.sin(d*2*Math.PI/3.4));
    const sec = [c[0] + u, c[1] + e2[1]*v, c[2] + e2[2]*v], k = ss(0, .14, r);
    return [mix(p[0], sec[0], k) + dC[0]*d, mix(p[1], sec[1], k) + dC[1]*d, mix(p[2], sec[2], k) + dC[2]*d]; };
  // the anus: a closed pucker at rest, the canal running up and back about 30 mm
  const aD = [0, .2, -1];
  const anus = (rim, i, r, h) => { const c = centre(rim); if(i < 0) return [c[0], c[1] + aD[1]*30, c[2] + aD[2]*30]; const p = rim[i], d = 30*r, k = ss(0, .25, r), sq = 1 + push*.8;
    return [mix(p[0], c[0], k*.92/sq), mix(p[1], c[1], k*.92/sq) + aD[1]*d, mix(p[2], c[2], k*.92/sq) + aD[2]*d]; };
  // the urethral opening: a short pit
  const meatus = (rim, i, r) => { const c = centre(rim); if(i < 0) return [c[0], c[1] + 1.5, c[2] - 4]; const p = rim[i], k = ss(0, .5, r); return [mix(p[0], c[0], k*.85), mix(p[1], c[1], k*.6) + 1.5*r, mix(p[2], c[2], k) - 4*r]; };
  // the space under the hood: the glans sits at its floor; from the hood's edge the roof (inner prepuce) runs back under the hood;
  // from the line under the glans the floor runs up over the glans's underside, tip and back to the coronal groove
  const clit = (rim, i, r, h) => { const c = centre(rim), L2 = rim.length, gw = P.glansW*(1 + .3*ar), gl = P.glansL*(1 + .3*ar);
    // the rim runs: top edge (the hood's free edge) left to right, down the right side, back along the bottom, up the left side
    const top = h.c1 - h.c0, side = h.r1 - h.r0;
    const deep = [c[0], c[1] + gl*1.1, c[2] - 1.5];
    if(i < 0) return deep;
    const p = rim[i], onBottom = i >= top + side && i < 2*top + side, onTop = i < top;
    const gx = (p[0] - c[0]), gc = [c[0] + gx*.75, c[1] + gl*.15, c[2] + .4];
    if(onBottom){ // over the glans: an arc from the bottom rim up round the tip onto its back
      const a = Math.PI*r*.95, R0 = gw*.5*Math.sqrt(Math.max(.15, 1 - Math.pow(gx/(gw*.5 + 1.5), 2)));
      const cy = c[1] + gl*.1, cz = c[2] + .2;
      return [p[0]*(1 - .25*r), mix(p[1], cy - Math.cos(a)*R0*.2, ss(0, .2, r)) + Math.sin(a*.5)*gl*.9*r, cz + Math.sin(a)*R0*.9 + (1 - ss(0, .3, r))*(p[2] - cz)*.5]; }
    // the roof and the sides: back under the hood toward the groove behind the glans
    return [mix(p[0], deep[0] + gx*.5, r), mix(p[1], deep[1], r), mix(p[2], deep[2] + 1.5*(1 - r)*(onTop ? 1 : .3), r)]; };
  return {canal, anus, meatus, clit};
}
return {grid, stations, pockets, randomWoman, REF, ST};
})();
if(typeof module !== "undefined") module.exports = VANAT;
