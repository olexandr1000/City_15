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
// smooth union: a cubic blend (continuous in curvature, so no highlight line where a blend begins); k is scaled so the deepest fill
// (k/4) is that of the usual quadratic blend
// a smooth 'either' of two 0..1 weights (a hard max would put a crease in the surface where the two weights are equal)
const orS = (a, b) => 1 - (1 - a)*(1 - b);
const smin = (a, b, k) => { k *= 1.5; const h = Math.max(k - Math.abs(a - b), 0)/k; return Math.min(a, b) - h*h*h*k/6; }, smax = (a, b, k) => -smin(-a, -b, k);
// a smooth curve through table points (monotone where the data are: no overshoot, no flat terraces at the points)
function pchip(X, Y){ const n = X.length, h = [], d = [], m = new Array(n);
  for(let i = 0; i < n - 1; i++){ h[i] = X[i + 1] - X[i]; d[i] = (Y[i + 1] - Y[i])/h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for(let i = 1; i < n - 1; i++){ if(d[i - 1]*d[i] <= 0) m[i] = 0; else { const w1 = 2*h[i] + h[i - 1], w2 = h[i] + 2*h[i - 1]; m[i] = (w1 + w2)/(w1/d[i - 1] + w2/d[i]); } }
  return x => { let i = 0; while(i < n - 2 && x > X[i + 1]) i++; const t = (x - X[i])/h[i], t2 = t*t, t3 = t2*t;
    return (2*t3 - 3*t2 + 1)*Y[i] + (t3 - 2*t2 + t)*h[i]*m[i] + (-2*t3 + 3*t2)*Y[i + 1] + (t3 - t2)*h[i]*m[i + 1]; }; }
// an ellipsoid's (approximate) signed distance
const ell = (p, c, r) => { const q0 = (p[0] - c[0])/r[0], q1 = (p[1] - c[1])/r[1], q2 = (p[2] - c[2])/r[2], k0 = Math.hypot(q0, q1, q2), k1 = Math.hypot(q0/r[0], q1/r[1], q2/r[2]); return k0 < 1e-9 ? -Math.min(...r) : k0*(k0 - 1)/k1; };
// an egg-shaped section swept along a line, with separate medial / lateral / front / back half-widths that change along it
function egg(p, A, B, sec, s, flat){ const ax = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...ax), u = ax.map(x => x/L);
  const w = [p[0] - A[0], p[1] - A[1], p[2] - A[2]], h = w[0]*u[0] + w[1]*u[1] + w[2]*u[2], t = clamp(h/L, 0, 1);
  const c = [A[0] + u[0]*t*L, A[1] + u[1]*t*L, A[2] + u[2]*t*L], d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
  // the section's frame: across (toward her side), front
  // (the half-widths blend smoothly across the section's axes, so the surface has no crease down the middle of each side)
  // (across is square to the axis, so a thigh swung out at the hip keeps its section)
  const ex0 = [s - u[0]*s*u[0], -u[1]*s*u[0], -u[2]*s*u[0]], exl = Math.hypot(...ex0), ex = ex0.map(x => x/exl);
  const dx = d[0]*ex[0] + d[1]*ex[1] + d[2]*ex[2], dy = d[1], S = sec(t), rx = mix(S.med, S.lat, ss(-22, 22, dx)), ry = mix(S.back, S.front, ss(-22, 22, dy));
  // (the inner side of the upper thigh is squarer than round: soft tissue presses flat against the other thigh, filling the corner
  // behind the perineum; the rest of the section stays an egg)
  // (flat = 0: the rest shape, the thigh's own round section before anything presses on it; the squareness eases in below the
  // root, where the round dome above takes over, so the two meet without a ridge)
  const sq = 2 + 1.2*(flat === undefined ? 1 : flat)*ss(10, -30, dx)*(1 - ss(.08, .35, h/L))*ss(0, 30, h), qx = Math.abs(dx/rx), qy = Math.abs(dy/ry);
  const q = Math.pow(Math.pow(qx, sq) + Math.pow(qy, sq), 1/sq), r = Math.min(rx, ry); let dist = (q - 1)*r*(q > 1 ? 1 : .95);
  // the ends: past the top it rounds off into the hip
  // the top end is a dome (the thigh grows out of the hip, no flat cap); the bottom is cut (the edge of the region)
  if(h < 0){ const R = S.cap || 60, sc = Math.sqrt(Math.max(1e-4, 1 - (h/R)*(h/R))); const q2 = Math.hypot(dx/(rx*sc), dy/(ry*sc)); dist = h < -R ? Math.hypot(dx, dy, -h - R) + 0 : (q2 - 1)*r*sc; }
  if(h > L) dist = Math.max(dist, h - L);
  return dist; }
function make(P){ const UBM = 54;
  const BF = P.fat, dF = clamp(BF - 27, -11, 19), tB = 8 + .9*(BF - 15), tT = 5 + .75*(BF - 15), tM = (6 + .65*(BF - 15))*(P.monsF || 1)*(P.monsK0 ?? .25);
  const g = 1 + dF*.012;                                               // overall girth with fat
  // ---- the masses (reference woman; grown with fat where fat collects) ----
  const waist = {c:[0, -22, 262], r:[128*g, 92*(1 + dF*.018), 95]};               // the waist and lower ribs' region
  // (the lower belly and the mons sit back: five standing scans, turned upright by fitting each into the same woman's lower-body or
  // full-body scan, show the front 4-6 cm above the top of the cleft only about 13 mm in front of it; ours stood 11-23 mm further forward)
  const belly = {c:[0, 6 + (P.bellyDy ?? -24), 170], r:[118*g*(P.bellyW || 1), 66*(1 + dF*.03)*(P.bellyF || 1), 86]};                   // the lower belly (in front of the pelvis)
  // the pelvic mass: from the iliac crests (where the waist widens into the hips) down to the trochanters, closed below by the floor
  // between the legs (the strip's midline from the reference rig: mons, vulva, perineum, anus, natal cleft)
  const pelvis = {c:[0, -26, 62], r:[170*g, 88*g, 205]};
  const FY = [140, 90, 70, 45, 33, 16, 0, -8, -30, -40, -60, -90, -130, -200], FZ = [300, 130, 88, 58, 33, 12, 0, -1, 3, 6, 18, 40, 90, 300];
  if(P.floorF) P.floorF.forEach(([y, z]) => { const i = FY.indexOf(y); if(i >= 0) FZ[i] = z; });   // (trials)
  const floorT = pchip(FY.slice().reverse(), FZ.slice().reverse());
  const floorZ = (x, y) => floorT(clamp(y, FY[FY.length - 1], FY[0])) - .004*x*x;
  // (in front, beside the mons, the trunk gives way to the front of the thigh under the groin crease, which runs from the fold beside the
  // outer labium up and out to the front of the hip bone: the pubic triangle, about 16 cm across at the top and 13 cm tall. The pelvic
  // mass is taken away in a band from the crease down about 9 cm, where the front of the thigh's root (femD) shows; below the band its
  // own lower front stays, so the front of the hip keeps its round fall-off to the side. P.groin = 0 leaves the old low junction.)
  const GX = [36, 40, 42, 47, 56, 68, 80, 100, 118, 160], GZ = [-60, 8, 25, 50, 75, 100, 122, 138, 146, 150], groinT = pchip(GX, GZ);
  const groinZ = ax => ax <= GX[0] ? GZ[0] : ax >= GX[GX.length - 1] ? GZ[GZ.length - 1] : groinT(ax);
  // (and the other way: how far out from the midline the crease runs at a height, for the outer labium's slope down to it)
  const groinXT = pchip(GZ, GX), groinX = z => z <= GZ[0] ? GX[0] : z >= GZ[GZ.length - 1] ? GX[GX.length - 1] : groinXT(z);
  const groinSlab = (x, y, z) => { if(P.groin === 0) return -1e9; const fr = ss(-12, 28, y)*(1 - ss(95, 150, Math.abs(x))), g = groinZ(Math.abs(x)), D = P.slabD || 90;
    // (its upper face measured as a true distance from the crease line: beside the outer labia the line climbs steeply, about 5 mm up for
    // each 1 mm out, and a height difference there is about five times the distance, which made the cut a cliff instead of a fold)
    // (that local slope stopped where the crease's table starts, 36 mm out: inside it the line read as flat and far below, outside as
    // steep and close, so the distance jumped there and cut a narrow notch down the side of each outer labium. Now the distance to the
    // crease line itself, from a table worked out once: the line runs flat at the bottom of the cut under the vulva, then up the crease)
    const ax = Math.abs(x); if(fr <= 0) return -1e9;
    if(P.slabTrue === 0 || P.slabTrue === 1){ const gp = P.slabTrue === 0 ? 0 : (groinZ(ax + .5) - groinZ(ax - .5)); return Math.min(z - (g - D), (g - z)/Math.sqrt(1 + gp*gp)) - 40*(1 - fr); }
    return Math.min(z - (g - D), creaseD(ax, z)) - 40*(1 - fr); };
  // the signed distance to the crease line (positive below it), on a 1 mm table read with a cubic B-spline (smooth in value and slope)
  const cdX = 200, cdZ0 = -240, cdZ1 = 280, cdNZ = cdZ1 - cdZ0 + 1, cdT = new Float32Array((cdX + 1)*cdNZ), cdM = 60;
  { const pts = []; for(let x = 0; x < GX[0]; x += .5) pts.push([x, GZ[0]]);
    for(let z = GZ[0]; z <= GZ[GZ.length - 1]; z += .5) pts.push([groinX(z), z]);
    for(let x = GX[0]; x <= GX[GX.length - 1]; x += .5) pts.push([x, groinZ(x)]);
    for(let x = GX[GX.length - 1]; x <= cdX + 70; x += .5) pts.push([x, GZ[GZ.length - 1]]);
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const seg = []; for(let i = 0; i + 1 < pts.length; i++){ const [ax0, az0] = pts[i], [bx0, bz0] = pts[i + 1]; if(Math.hypot(bx0 - ax0, bz0 - az0) < 1e-6) continue; seg.push([ax0, az0, bx0, bz0, Math.min(ax0, bx0), Math.max(ax0, bx0), Math.min(az0, bz0), Math.max(az0, bz0)]); }
    for(let i = 0; i <= cdX; i++) for(let j = 0; j < cdNZ; j++){ const px = i, pz = cdZ0 + j; let best = cdM*cdM;
      for(const S of seg){ const dx = px < S[4] ? S[4] - px : px > S[5] ? px - S[5] : 0, dz = pz < S[6] ? S[6] - pz : pz > S[7] ? pz - S[7] : 0; if(dx*dx + dz*dz >= best) continue;
        const ex = S[2] - S[0], ez = S[3] - S[1], t = clamp(((px - S[0])*ex + (pz - S[1])*ez)/(ex*ex + ez*ez), 0, 1), qx = S[0] + t*ex - px, qz = S[1] + t*ez - pz, d2 = qx*qx + qz*qz; if(d2 < best) best = d2; }
      const d = Math.sqrt(best); cdT[i*cdNZ + j] = pz < groinZ(px) ? d : -d; } }
  const cbw = t => { const t2 = t*t, t3 = t2*t; return [(1 - 3*t + 3*t2 - t3)/6, (4 - 6*t2 + 3*t3)/6, (1 + 3*t + 3*t2 - 3*t3)/6, t3/6]; };
  const creaseD = (ax, z) => { const x = clamp(ax, 0, cdX - 1.001), y = clamp(z - cdZ0, 0, cdNZ - 1.001), i = Math.floor(x), j = Math.floor(y), A = cbw(x - i), B = cbw(y - j); let v = 0;
    for(let a = 0; a < 4; a++){ const ii = Math.min(cdX, Math.abs(i - 1 + a)); for(let b = 0; b < 4; b++) v += A[a]*B[b]*cdT[ii*cdNZ + clamp(j - 1 + b, 0, cdNZ - 1)]; } return v; };
  // the fat pad over the symphysis: a dome whose lower edge stops at the top of the vulva (it does not curl back under itself; the
  // floor rises steeply from the urethral opening past the glans to the anterior commissure just under the dome, rig: (33,33), (45,58))
  // (the mons and the lower belly fitted to five upright standing scans, row by row across from the top of the cleft (scans/, monsfit.sh), with
  // a penalty on any shelf in the side profile: the mons sits 12 mm further back and 6 mm higher than first built, projects less (tM x 0.25)
  // and its lower half is 1.18 times its upper, so it tapers into the outer labia; the belly 24 mm back. Against the scans the solved mesh
  // went from 6.8 to 4.8 mm rms, within about 1 mm along the midline above the cleft)
  // (the fullness beside the outer labia, P.lcf, below: in sdfSide)
  // (set 10 mm back from where the five-scan average put it: averaging blurred each woman's crease beside the labium, and this mass had
  // filled the bottom of the V)
  const LCF0 = {c:[48, 12, 12], r:[24, 22, 38], k:26};
  // the visible groin crease (VC: points (out, up) in mm, the top of the cleft about 47 up) and its depth by height (VD)
  const VC = P.vc || [[14, -14], [24, 7], [43, 27], [55, 47], [64, 67], [75, 87], [86, 107], [100, 130], [118, 146]];
  const VD = P.vcD || [[-14, 4], [7, 6.5], [27, 4], [47, 1.5], [67, .4], [87, 0]];
  const vcDepth = z => { if(z <= VD[0][0]) return VD[0][1]*ss(VD[0][0] - 20, VD[0][0], z); if(z >= VD[VD.length - 1][0]) return VD[VD.length - 1][1];
    let i = 1; while(VD[i][0] < z) i++; const a = VD[i - 1], c = VD[i], t = (z - a[0])/(c[0] - a[0]); return mix(a[1], c[1], t*t*(3 - 2*t)); };
  const vcDist = (x, z) => { let best = 1e9; for(let i = 0; i + 1 < VC.length; i++){ const [ax, az] = VC[i], [bx, bz] = VC[i + 1], ex = bx - ax, ez = bz - az;
      const t = clamp(((x - ax)*ex + (z - az)*ez)/(ex*ex + ez*ez), 0, 1), qx = ax + t*ex - x, qz = az + t*ez - z, dd = qx*qx + qz*qz; if(dd < best) best = dd; } return Math.sqrt(best); };
  // (the groove's depth at a point: added to the body's distance here, and to the outer labium's in vulva.js, so the labium's side curves
  // down into the fold instead of standing over it as a shelf)
  const vcGroove = (p, s) => { if(P.vcrease === 0 || p[1] <= -10) return 0; const ax = s*p[0]; if(ax <= 0) return 0; const D = vcDepth(p[2])*(1 + .03*dF); if(D <= .01) return 0;
    const dist = vcDist(ax, p[2]), w = (P.vcW ?? 10)*(1 + .015*dF); return D*Math.exp(-(dist*dist)/(w*w))*ss(-10, 20, p[1]); };
  const vcreaseX = z => { if(z <= VC[0][1]) return VC[0][0]; if(z >= VC[VC.length - 1][1]) return VC[VC.length - 1][0]; let i = 1; while(VC[i][1] < z) i++;
    const a = VC[i - 1], c = VC[i]; return mix(a[0], c[0], (z - a[1])/(c[1] - a[1])); };
  const mons = {c:[0, 38 + tM*.45 + (P.monsDy ?? -12), 92 + (P.monsDz ?? 5.6)], r:[(64 + .7*tM)*(P.monsW || 1), 24 + .45*tM, (38 + .3*tM)*(P.monsRz || 1)]};
  // the side of the hip: a long, gentle fullness from the iliac crest over the trochanter into the outer thigh (gluteus medius above,
  // the trochanteric fat and the outer thigh below), blended wide so the contour runs on without a step; with more fat the outer
  // thigh fills out lower down (the gynoid depot)
  const hipS = s => ({c:[s*(124 + .45*dF), -40, 24], r:[46 + .8*dF, 66*g, 120]});
  const sadS = s => ({c:[s*(126 + .55*dF), -44, -70], r:[34 + 1.2*Math.max(0, dF + 4), 66*g, 90]});
  // the buttock: the gluteus maximus under the main female fat depot. Fuller in its lower half (it projects furthest back a little
  // above the crotch), rounding up into the lower back, its underside tucking onto the back of the thigh at the gluteal furrow
  // with her weight the buttocks change in size and in shape: the gluteal fat depot is the main female store, so they grow more than
  // the fat layer elsewhere; leaner, they are smaller, higher and rounder; heavier, wider, fuller and set lower, overhanging the thigh
  // more (a deeper furrow); with age (and more so with more fat) they sit lower and flatter on top. Her gluteal muscle (glute) scales
  // the mass under the fat.
  // kb: her buttock fat thickness against the reference woman's (mm); sagA: age sag 0..1
  const kb = tB - 18.8, sagA = clamp((P.age - 35)/30, 0, 1)*(1 + .3*Math.max(0, kb)/12), glu = P.glute || 1;
  const bu = {cx:64 + .45*kb, cy:-100 - 1.1*kb, cz:40 - .5*Math.max(0, kb) - 10*sagA, med:72 + .4*kb, medLow:82 + .6*kb, lat:(90 + 1.3*kb)*glu,
    up:132 + .8*kb - 22*sagA, down:76 + .9*Math.max(0, kb) + .4*Math.min(0, kb) + 12*sagA, backUp:(88 + .9*kb)*glu*(1 - .1*sagA), backDown:(80 + 1.5*kb)*glu};
  const tilt = .44 - .16*sagA, ct = Math.cos(tilt), st = Math.sin(tilt);
  function buttD(p, s){ const x = s*p[0] - bu.cx, y0 = p[1] - bu.cy, z0 = p[2] - bu.cz, z = z0*ct + y0*st, y = y0*ct - z0*st;
    // (fullest back a little above its centre's height, tapering above into the lower back)
    // (the inner side fuller toward the bottom: the two buttocks stay together down to the furrow, the cleft closed almost to the anus)
    const rx = mix(mix(bu.medLow, bu.med, ss(-50, 40, z)), bu.lat, ss(-30, 30, x)), rz = mix(bu.down, bu.up, ss(-30, 30, z)), ryB = mix(bu.backDown, bu.backUp, ss(-64 - 5.6*sagA, 106 + 3*kb + 9.4*sagA, z)), ry = mix(ryB, 60, ss(-60, 45, y));
    const q0 = x/rx, q1 = y/ry, q2 = z/rz, k0 = Math.hypot(q0, q1, q2), k1 = Math.hypot(q0/rx, q1/ry, q2/rz); return k0 < 1e-9 ? -50 : k0*(k0 - 1)/k1; }
  // the thigh: from inside the hip down toward the knee, converging inward; its section egg-shaped and fullest at the inner thigh
  // a little below the crotch
  // (P.abd: the rest shape for the soft-tissue solve has the thighs swung out about the hip joints, by this many degrees each, so
  // nothing presses: the inner thighs, the outer labia and the perineum each keep their own unloaded shape; the solver brings the legs
  // together and makes the contacts. The hip joint's centre: about 85 mm out from the midline, 18 mm behind and 82 mm above the opening, level with the top of the
  // pubic bone (research B: the symphysis's upper border at +82; the femoral heads and the trochanters' tips at about that height).)
  const abd = (P.abd || 0)*Math.PI/180, HJ = s => [s*85, -18, 82];
  const swing = (q, s) => { if(!abd) return q; const H = HJ(s), r = [q[0] - H[0], q[1] - H[1], q[2] - H[2]], c = Math.cos(abd), sn = Math.sin(abd);
    return [H[0] + r[0]*c - s*r[2]*sn, q[1], H[2] + s*r[0]*sn + r[2]*c]; };
  // (P.thA moves its root for trials; the section's profile keeps its heights below the vulva, laid out from the reference root. The
  // front of the root under the groin crease is its own mass, femD, below.)
  const TA = P.thA || [100, -44, 46], TA0 = [100, -44, 46], dTA = TA[2] - TA0[2];
  const thighS = (s, legacy) => ({A:swing([s*TA[0], TA[1], TA[2]], s), B:swing([s*80, -22, -430], s), flat:P.abd ? 0 : 1, sec:t0 => { const t = (t0*(476 + dTA) - dTA)/476;
    // (the inner thigh reaches its full fat and adductor bulk within a few centimetres below the vulva, so with the legs together the
    // two thighs meet just under it in most women: only lean women keep a small gap there)
    const top = ss(.05, .15, t), knee = ss(.15, 1, t), up = ss(-.05, .2, t);
    return {med:mix(38, 87 + .7*tT, top)*(1 - .32*knee), lat:mix(62, 74 + .35*tT, up)*(1 - .28*knee), front:(legacy ? mix(78, 88 + .45*tT, up) : mix(P.thFr0 ?? 58, 88 + .45*tT, ss(-.05, P.thUp1 ?? .35, t)))*(1 - .34*knee), back:mix(88, 90 + .45*tT, top)*(1 - .38*knee), cap:70}; }});
  // the front of the upper thigh under the groin crease (the femoral triangle: iliopsoas, pectineus and sartorius over the front of the
  // hip joint, the femoral vessels, and the fat over them): an oval mass laid along the crease, below and outside it, swung with the
  // thigh. It stands a little lower than the lower belly above the crease: two true-scale standing scans show the thigh's front there
  // 10-25 mm behind where this mass first put it (nearly flush with the belly), the lower front rounding back toward the hips; at
  // mid-thigh their fronts and ours agree. (Its depth out to the front, ry, 64 -> 52 mm; and the thigh's own front starts 58 mm from
  // its axis at the root, not 78, reaching full fullness by a third of the way to the knee.)
  const FM = Object.assign({c:[96, -6, 76], a:92, b:66, ry:52, ang:.42}, P.fem || {});
  function femD(p, s){ const c = swing([s*FM.c[0], FM.c[1], FM.c[2]], s), dx = s*(p[0] - c[0]), dz = p[2] - c[2], ca = Math.cos(FM.ang), sa = Math.sin(FM.ang);
    const ang = FM.ang - (abd || 0), cu = Math.cos(ang), su = Math.sin(ang);
    // (the long axis tilted out at the top, along the crease)
    const u = dx*su + dz*cu, v = dx*cu - dz*su; return ell([v, p[1], u], [0, c[1], 0], [FM.b, FM.ry, FM.a]); }
  // the outer labia: two fat bolsters (about 30 mL each at a normal weight, more with fat) running from the mons down along the cleft
  // to behind the opening; their inner faces meet in the midline (the closed cleft), their outer slopes run into the groin creases
  const lmA = [0, .67, .74], lmN = [0, .74, -.67], lmC = [0, 18, 26], lmLen = 52 + .5*dF, lmW = 15 + .25*dF, lmH = 13 + .3*dF;
  function majD(p, s){ const q = [s*p[0] - (13 + .2*dF), p[1] - lmC[1], p[2] - lmC[2]], u = q[1]*lmA[1] + q[2]*lmA[2], w = q[1]*lmN[1] + q[2]*lmN[2] - 5, v = q[0];
    // fuller and lower in front (into the mons), rounder behind
    const t = u/lmLen, rw = lmW*(1 + .15*t), rh = lmH*(1 - .12*t), x0 = v/rw, x1 = u/lmLen, x2 = w/rh, k0 = Math.hypot(x0, x1, x2), k1 = Math.hypot(x0/rw, x1/lmLen, x2/rh);
    return k0 < 1e-9 ? -10 : k0*(k0 - 1)/k1; }
  // the lower back over the sacrum: below the hollow of the waist the back sweeps out over the sacrum (flat, about 10 cm across, the
  // dimples over the posterior iliac spines at its upper corners) into the top of the buttocks, one S-curve in profile
  const sac = {c:[0, -98 - .2*dF, 142], r:[98*g, 30 + .25*dF, 60]};
  // the upper buttock (the upper fibres of gluteus maximus and the fat over them): it carries the buttock's convexity up to the level
  // of the iliac crests, where the hollow of the lower back turns, so the profile is one rounded mass from there to the furrow
  const ubS = s => ({c:[s*(54 + .7*kb - 9*sagA), -117 - 1.1*kb, 108 - 6*sagA], r:[93 + 1.4*kb - 27*sagA, (38 + .8*kb)*glu*(1 - .12*sagA), 69], med:UBM + .4*kb});
  // its inner side is rounder than its outer (the cheek curves in to meet the other one, so the cleft runs deep up to the sacrum),
  // its outer side long and flat into the hip
  const ubD = (p, s, u) => { const x = s*p[0] - s*u.c[0], rx = mix(u.med, u.r[0], ss(-36, 36, x)); return ell([x, p[1], p[2]], [0, u.c[1], u.c[2]], [rx, u.r[1], u.r[2]]); };
  // the thigh's own distance: the swept egg and the front of its root, one mass
  // the inner thigh's upper front (adductor longus, pectineus and gracilis at their origins on the pubis, and the inner thigh's fat
  // pad, part of the gluteofemoral fat): it comes forward and in just below the groin, so that standing with the legs together the outer
  // labia sit back between the two thighs, whose fronts stand level with them or a little in front (a standing 3D scan, We Are Beautiful
  // 224629: at the level of the opening the thighs 40-55 mm out are 1-11 mm in front of the labia, and they meet about 2 cm below the
  // top of the cleft); an oval mass along the thigh, swung with it. Averaged over four standing scans that holds lower down: at the top
  // of the cleft the thighs are 1-7 mm behind the labia (the first scan was the exception), 15-30 mm below it they are well in front of
  // the tucked-under vulva; so the mass sits low (about 30 mm below the top of the cleft) and modest (P.add = 0 leaves it out)
  const AD = Object.assign({c:[50, 6, 4], r:[24, 18, 30], k:30}, P.add || {});   // (broad and flat, blended wide: a narrower mass stood out as an egg)
  function addD(p, s){ const c = swing([s*AD.c[0], AD.c[1], AD.c[2]], s); return ell(p, c, AD.r); }
  const thighOwn = (p, s, th, noAdd) => { let e = egg(p, th.A, th.B, th.sec, s, th.flat); if(P.fem !== 0) e = smin(e, femD(p, s), 30); return !P.add || noAdd ? e : smin(e, addD(p, s), AD.k); };
  function sdfSide(p, s, noThigh, carve){
    let d = ell(p, waist.c, waist.r);
    d = smin(d, ell(p, belly.c, belly.r), 40);
    { const pv = smax(smax(ell(p, pelvis.c, pelvis.r), floorZ(p[0], p[1]) - p[2], 24), groinSlab(p[0], p[1], p[2]), 14); d = smin(d, pv, 45); }
    // (the mons is a triangle seen from the front: wide at the top, narrowing down to the width of the outer labia at the commissure,
    // its sloping sides the groin creases)
    // (below its middle the mons reaches out to the creases on both sides: one broad, low cushion from crease to crease, not a narrow
    // mound with a flat strip of skin beside it; its section at each height is made as wide as the space between the creases there)
    { let rx = mons.r[0]*mix(.42, 1.05, ss(mons.c[2] - mons.r[2]*.95, mons.c[2] + mons.r[2]*.6, p[2]));
      if(P.monsCrease !== 0 && p[2] < mons.c[2]){ const q = (mons.c[2] - p[2])/mons.r[2], w = groinX(p[2]) - (P.monsIn || 20), rc = w/Math.sqrt(Math.max(.3, 1 - q*q)); const e = rc - rx, k = P.monsK || 10, sp = e > k ? e : e < -k ? 0 : (e + k)*(e + k)/(4*k); rx += ss(0, .25, q)*(1 - ss(P.monsQ0 || .5, P.monsQ1 || .9, q))*sp; }
      // (its lower half longer than its upper (P.monsRzD): the mons tapers down into the outer labia like a teardrop, so a side
      // profile is steepest just above the top of the cleft and flattens going up, as in the five scans; a round lower half turned
      // under itself and left a shelf with a shadow beneath it)
      const rzD = p[2] < mons.c[2] ? mons.r[2]*(P.monsRzD ?? 1.18) : mons.r[2];
      d = smin(d, ell(p, mons.c, [rx, mons.r[1], rzD]), P.monsBlend || 30); }
    d = smin(d, ell(p, sac.c, sac.r), 44);
    // the fullness beside the outer labia (P.lcf): fat over the adductors' origins on the pubic bone, between the outer labium and the
    // thigh. Five standing scans show the front there level with the labia (ours stood 5-9 mm behind, the labia like tubes between
    // receding thighs). It is the trunk's, carried by the pelvis: as a mass on the thigh it had to be pushed into the labium's side when
    // the legs closed and the skin there crumpled
    if(P.lcf !== 0){ const L2 = P.lcf || LCF0; d = smin(d, ell(p, [s*L2.c[0], L2.c[1], L2.c[2]], L2.r), L2.k || 20); }
    { const ub = ubS(s); d = smin(d, Math.max(ubD(p, s, ub), .4 - s*p[0]), 40); }
    if(!P.noMaj) d = smin(d, Math.max(majD(p, s), .4 - s*p[0]), 12);      // (left out when the detailed vulva strip is laid on the body)
    const mid = .4 - s*p[0], hp = hipS(s), sd = sadS(s), th = thighS(s);
    d = smin(d, ell(p, hp.c, hp.r), 48);
    // the buttock and the thigh stay on her side (where the two sides would cross, they touch: the natal cleft, the inner thighs)
    // (carve: another part, the outer labium, that the soft inner thigh yields around)
    const dB = Math.max(buttD(p, s), mid), dT = Math.max(thighOwn(p, s, th), mid, carve === undefined ? -1e9 : carve);
    // tight at the furrow and along the cleft (so the crease stays crisp up to the sacral glabella), melting into the lower back
    // above and the hip at the side
    const kB = mix(18, 46, orS(ss(20, 110, p[2]), ss(95, 150, s*p[0])))*mix(.28, 1, orS(ss(6, 34, s*p[0]), ss(185, 215, p[2])));
    d = smin(d, dB, kB);
    // the thigh joins: at the gluteal furrow a crease, deepest on the inner side and under the buttock, fading out toward the outer
    // thigh; at the front of the hip and the groin a looser join
    const fold = ss(-55, -95, p[1])*ss(135, 55, s*p[0])*ss(30, -12, p[2]);
    if(noThigh) return d;
    d = smin(d, dT, mix(24, 3.5, fold));
    d = smin(d, ell(p, sd.c, sd.r), 40);
    // the groin crease as the skin shows it: one line from beside the outer labium (the genitocrural fold) up and out to the front of
    // the hip (the inguinal crease), a soft groove along it. The skin there is held to the deep fascia (Colles' fascia on the
    // ischiopubic ramus below, the inguinal ligament above), so it folds in while the fat on either side stands out. Two true-scale
    // standing scans: 9-12 mm deep 40 mm below the top of the cleft, about 20 mm out, 5-8 mm deep and about 40 mm out 20 mm below it,
    // 2-5 mm level with it, 1-3 mm higher up, about 20 mm across at half depth (research B: a V-shaped crease 5-15 mm deep that
    // deepens with body fat)
    d += vcGroove(p, s);
    // above the waist cut nothing more is needed; below the thighs' cut nothing either
    return d; }
  function parts(p, s){ const ub = ubS(s); return {waist:ell(p, waist.c, waist.r), pelvis:smax(ell(p, pelvis.c, pelvis.r), floorZ(p[0], p[1]) - p[2], 24), sac:ell(p, sac.c, sac.r), ubS:ubD(p, s, ub), hip:ell(p, hipS(s).c, hipS(s).r), butt:buttD(p, s), sad:ell(p, sadS(s).c, sadS(s).r), thigh:thighOwn(p, s, thighS(s))}; }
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
  // where the thigh meets the trunk: negative on the thigh's side of the junction (the groin crease in front, the fold under the
  // buttock behind, the inner thigh beside the vulva), positive on the trunk's
  // (the line where the thigh's patch starts is taken with the thigh's front as it was before its root was set back (legacy): the line
  // stays where it ran cleanly, while the skin takes the new shape; with the new front it dropped onto the inner thigh and folded at
  // the crotch end)
  function junction(p, s){ const th = thighS(s, P.junctionNew ? false : true); return thighOwn(p, s, th) - sdfSide(p, s, true); }
  // the thigh alone (its distance), for where other parts press against it
  // (noAdd: without the inner thigh's adductor mass, for the outer labium's blend: the mass lies against the labium's side in the open pose
  // and a crisp join there made a sharp V that crumpled when the legs closed)
  function thighD(p, s, noAdd){ const th = thighS(s); return thighOwn(p, s, th, noAdd); }
  return {P, parts, sdfSide, junction, thighD, grad, project, ray, measure, tB, tT, tM, groinZ, groinX, vcreaseX, vcGroove};
}
return {make};
})();
if(typeof module !== "undefined") module.exports = VBODY;
