// Soft tissue of the lower body: tetrahedra under the skin, solved with XPBD (extended position-based dynamics: each constraint is
// solved in turn with a compliance, small time steps, so the result is the tissue's real elastic answer, not a stiffness that depends on
// the step count). Units: mm, kg, s (so a modulus in kPa is the same number in kg/(mm s^2)).
//  - each tetrahedron is a stable Neo-Hookean solid (Macklin and Mueller 2021): a shape term (shear modulus mu) and a volume term
//    (Lame lambda), so fat keeps its volume when pressed and bulges elsewhere;
//  - the skin is a membrane over it that resists stretching (not compression: it folds);
//  - nodes deep in the thigh and pelvis are carried by the bones (pelvis still, each femur turning about its hip joint);
//  - skin meets skin with contact and friction (thigh on thigh, thigh on outer labium, labium on labium, buttock on buttock), between
//    any two pieces of skin that are not neighbours at rest.
var VSOFT = (function(){
"use strict";
// tissues (shear modulus mu in kPa, Poisson's ratio nu): fat about 0.4-1.1 kPa in shear and near incompressible; relaxed skeletal muscle
// about 4-8 kPa (Young's), so about 2 in shear; the outer labium's fat pad soft like other subcutaneous fat; the perineal body firmer
// (about 29 kPa Young's, research C)
const TISSUE = [{mu:.7, nu:.47}, {mu:2.2, nu:.47}, {mu:.55, nu:.47}, {mu:9, nu:.45}];
const RHO = 9.5e-7;                       // kg per mm^3 (fat 0.9, muscle 1.06 g/cm^3)
function make(M, opt){ opt = opt || {};
  const X0 = M.X0, T = M.T, B = M.B, n = X0.length/3, m = T.length/4, nb = B.length/3;
  const x = Float64Array.from(X0), v = new Float64Array(3*n), xp = new Float64Array(3*n), w = new Float64Array(n), mass = new Float64Array(n);
  // ---- rest data per tetrahedron ----
  const skip = new Uint8Array(m); let nSkip = 0;
  const Dinv = new Float64Array(9*m), V0 = new Float64Array(m), aH = new Float64Array(m), aD = new Float64Array(m), gam = new Float64Array(m);
  for(let e = 0; e < m; e++){ const i0 = T[4*e], i1 = T[4*e + 1], i2 = T[4*e + 2], i3 = T[4*e + 3];
    const d = [X0[3*i1] - X0[3*i0], X0[3*i2] - X0[3*i0], X0[3*i3] - X0[3*i0], X0[3*i1 + 1] - X0[3*i0 + 1], X0[3*i2 + 1] - X0[3*i0 + 1], X0[3*i3 + 1] - X0[3*i0 + 1], X0[3*i1 + 2] - X0[3*i0 + 2], X0[3*i2 + 2] - X0[3*i0 + 2], X0[3*i3 + 2] - X0[3*i0 + 2]];
    const det = d[0]*(d[4]*d[8] - d[5]*d[7]) - d[1]*(d[3]*d[8] - d[5]*d[6]) + d[2]*(d[3]*d[7] - d[4]*d[6]);
    const id = 1/det, inv = [(d[4]*d[8] - d[5]*d[7])*id, (d[2]*d[7] - d[1]*d[8])*id, (d[1]*d[5] - d[2]*d[4])*id, (d[5]*d[6] - d[3]*d[8])*id, (d[0]*d[8] - d[2]*d[6])*id, (d[2]*d[3] - d[0]*d[5])*id, (d[3]*d[7] - d[4]*d[6])*id, (d[1]*d[6] - d[0]*d[7])*id, (d[0]*d[4] - d[1]*d[3])*id];
    for(let k = 0; k < 9; k++) Dinv[9*e + k] = inv[k]; const vol = det/6; V0[e] = vol;
    // (a sliver, nearly flat, holds almost no tissue and its shape is ill-defined: it is left out of the solve, its neighbours carry
    // its nodes)
    let lmax = 0; for(const [p, q] of [[i0, i1], [i0, i2], [i0, i3], [i1, i2], [i1, i3], [i2, i3]]) lmax = Math.max(lmax, Math.hypot(X0[3*p] - X0[3*q], X0[3*p + 1] - X0[3*q + 1], X0[3*p + 2] - X0[3*q + 2]));
    if(6*Math.SQRT2*vol/(lmax*lmax*lmax) < (opt.qmin || .04)){ skip[e] = 1; nSkip++; }
    const ts = TISSUE[M.tis[e]] || TISSUE[0], mu = ts.mu*(opt.stiff || 1), lam = 2*mu*ts.nu/(1 - 2*ts.nu);
    aD[e] = 1/(mu*vol); aH[e] = 1/(lam*vol); gam[e] = 1 + mu/lam;
    for(const i of [i0, i1, i2, i3]) mass[i] += RHO*vol/4; }
  // held by bone: no mass of their own in the solve (they are moved, not pushed)
  for(let i = 0; i < n; i++) w[i] = M.pin[i] > .5 ? 0 : 1/mass[i];
  // ---- the skin: boundary edges, each resisting stretch (skin about 80 kPa at small strain, about 1.5 mm thick) ----
  const eSet = new Map(); for(let f = 0; f < nb; f++) for(let k = 0; k < 3; k++){ const a = B[3*f + k], b = B[3*f + (k + 1) % 3], key = a < b ? a*n + b : b*n + a; if(!eSet.has(key)) eSet.set(key, [Math.min(a, b), Math.max(a, b)]); }
  const SE = Array.from(eSet.values()), ne = SE.length, sE = new Int32Array(2*ne), sL = new Float64Array(ne);
  SE.forEach(([a, b], k) => { sE[2*k] = a; sE[2*k + 1] = b; sL[k] = Math.hypot(X0[3*a] - X0[3*b], X0[3*a + 1] - X0[3*b + 1], X0[3*a + 2] - X0[3*b + 2]); });
  const kSkin = 80*1.5*.6*(opt.skin || 1), aS = 1/kSkin;
  // ---- the skin's bending: two skin faces across an edge keep the angle they had at rest. Skin, with the superficial fascia under it, is
  // a stiff sheet on soft fat: squeezed, it folds in a few broad folds (for a film on a soft base the wavelength is about
  // 2 pi t (E_skin / 3 E_fat)^(1/3), here about 2 cm), not crumpled at the scale of the tissue mesh, which is what a membrane with no
  // bending stiffness does. Bending modulus D = E t^3 / 12 (E about 80 kPa, t about 1.5 mm: about 22 kPa mm^3); for an edge of
  // length l between faces of areas A1 and A2 the stiffness to a change in its angle is 3 D l^2 / (A1 + A2) (discrete shells) ----
  const eF = new Map(); for(let f = 0; f < nb; f++) for(let k = 0; k < 3; k++){ const a = B[3*f + k], b = B[3*f + (k + 1) % 3], c = B[3*f + (k + 2) % 3], key = a < b ? a*n + b : b*n + a;
    let L = eF.get(key); if(!L){ L = []; eF.set(key, L); } L.push(a, b, c); }
  const BEl = []; for(const L of eF.values()) if(L.length === 6) BEl.push(L[0], L[1], L[2], L[5]);
  const nbe = BEl.length/4, bE = Int32Array.from(BEl), th0 = new Float64Array(nbe), aB = new Float64Array(nbe), lamB = new Float64Array(nbe);
  const Dskin = 80*Math.pow(1.5, 3)/12*(opt.bend === undefined ? 1 : opt.bend);
  // (the angle across an edge (x3, x4) between the face with x1 and the face with x2, signed; and its gradient for each of the four)
  const gB = new Float64Array(12);
  function dihedral(X, k, grad){ const i1 = bE[4*k + 2], i2 = bE[4*k + 3], i3 = bE[4*k], i4 = bE[4*k + 1];
    const ex = X[3*i4] - X[3*i3], ey = X[3*i4 + 1] - X[3*i3 + 1], ez = X[3*i4 + 2] - X[3*i3 + 2], el = Math.hypot(ex, ey, ez);
    const p1x = X[3*i1] - X[3*i3], p1y = X[3*i1 + 1] - X[3*i3 + 1], p1z = X[3*i1 + 2] - X[3*i3 + 2], r1x = X[3*i1] - X[3*i4], r1y = X[3*i1 + 1] - X[3*i4 + 1], r1z = X[3*i1 + 2] - X[3*i4 + 2];
    const p2x = X[3*i2] - X[3*i4], p2y = X[3*i2 + 1] - X[3*i4 + 1], p2z = X[3*i2 + 2] - X[3*i4 + 2], r2x = X[3*i2] - X[3*i3], r2y = X[3*i2 + 1] - X[3*i3 + 1], r2z = X[3*i2 + 2] - X[3*i3 + 2];
    const n1x = p1y*r1z - p1z*r1y, n1y = p1z*r1x - p1x*r1z, n1z = p1x*r1y - p1y*r1x, n2x = p2y*r2z - p2z*r2y, n2y = p2z*r2x - p2x*r2z, n2z = p2x*r2y - p2y*r2x;
    const q1 = n1x*n1x + n1y*n1y + n1z*n1z, q2 = n2x*n2x + n2y*n2y + n2z*n2z; if(q1 < 1e-12 || q2 < 1e-12 || el < 1e-9) return NaN;
    const cx = n1y*n2z - n1z*n2y, cy = n1z*n2x - n1x*n2z, cz = n1x*n2y - n1y*n2x, s12 = Math.sqrt(q1*q2), th = Math.atan2((cx*ex + cy*ey + cz*ez)/(el*s12), (n1x*n2x + n1y*n2y + n1z*n2z)/s12);
    if(grad){ const a1 = (r1x*ex + r1y*ey + r1z*ez)/el, a2 = (p2x*ex + p2y*ey + p2z*ez)/el, b1 = (p1x*ex + p1y*ey + p1z*ez)/el, b2 = (r2x*ex + r2y*ey + r2z*ez)/el;
      gB[0] = -el*n1x/q1; gB[1] = -el*n1y/q1; gB[2] = -el*n1z/q1; gB[3] = -el*n2x/q2; gB[4] = -el*n2y/q2; gB[5] = -el*n2z/q2;
      gB[6] = -(a1*n1x/q1 + a2*n2x/q2); gB[7] = -(a1*n1y/q1 + a2*n2y/q2); gB[8] = -(a1*n1z/q1 + a2*n2z/q2);
      gB[9] = b1*n1x/q1 + b2*n2x/q2; gB[10] = b1*n1y/q1 + b2*n2y/q2; gB[11] = b1*n1z/q1 + b2*n2z/q2; }
    return th; }
  for(let k = 0; k < nbe; k++){ const t = dihedral(X0, k, false); th0[k] = isNaN(t) ? 0 : t; const i1 = bE[4*k + 2], i2 = bE[4*k + 3], i3 = bE[4*k], i4 = bE[4*k + 1];
    const ar = (a, b, c) => { const ux = X0[3*b] - X0[3*a], uy = X0[3*b + 1] - X0[3*a + 1], uz = X0[3*b + 2] - X0[3*a + 2], vx = X0[3*c] - X0[3*a], vy = X0[3*c + 1] - X0[3*a + 1], vz = X0[3*c + 2] - X0[3*a + 2]; return Math.hypot(uy*vz - uz*vy, uz*vx - ux*vz, ux*vy - uy*vx)/2; };
    const l2 = (X0[3*i4] - X0[3*i3])**2 + (X0[3*i4 + 1] - X0[3*i3 + 1])**2 + (X0[3*i4 + 2] - X0[3*i3 + 2])**2, A = ar(i1, i3, i4) + ar(i2, i3, i4);
    aB[k] = isNaN(t) || A < 1e-9 || Dskin <= 0 ? -1 : A/(3*Dskin*l2); }
  // ---- the skin's vertices and faces for contact ----
  const isB = new Uint8Array(n); for(let k = 0; k < B.length; k++) isB[B[k]] = 1; const BV = []; for(let i = 0; i < n; i++) if(isB[i]) BV.push(i);
  // (contact faces at rest: the two sides of a closed cleft, about 0.8 mm apart, which must also push on each other)
  const cf = new Int8Array(n); { const fnx = new Float64Array(n); for(let f = 0; f < nb; f++){ const a = B[3*f], b = B[3*f + 1], c = B[3*f + 2];
      const ux = X0[3*b] - X0[3*a], uy = X0[3*b + 1] - X0[3*a + 1], uz = X0[3*b + 2] - X0[3*a + 2], vx = X0[3*c] - X0[3*a], vy = X0[3*c + 1] - X0[3*a + 1], vz = X0[3*c + 2] - X0[3*a + 2];
      const nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx, l = Math.hypot(nx, ny, nz) || 1; for(const i of [a, b, c]) fnx[i] += nx/l; }
    for(const i of BV) if(Math.abs(X0[3*i]) < 1.6 && Math.abs(fnx[i]) > 1.2) cf[i] = X0[3*i] > 0 ? 1 : -1; }
  const foldGap = opt.foldGap || .9, tau = opt.thick || .35, Rex = opt.rex || 7, maxPen = opt.maxPen || 4, muF = opt.friction === undefined ? .5 : opt.friction;
  // ---- the bones: targets for held nodes (the femur on each side turned about its hip joint by an angle about the front-back axis) ----
  const H = M.hip, side = M.side, wF = M.wF; let ang = 0;
  function target(i, out){ const x0 = X0[3*i], y0 = X0[3*i + 1], z0 = X0[3*i + 2], s = side[i] >= 0 ? 1 : -1, wf = wF[i];
    if(!ang || !wf){ out[0] = x0; out[1] = y0; out[2] = z0; return; }
    const hx = s*H[0], hz = H[2], rx = x0 - hx, rz = z0 - hz, c = Math.cos(ang), sn = Math.sin(ang);
    const tx = hx + rx*c - s*rz*sn, tz = hz + s*rx*sn + rz*c; out[0] = x0 + (tx - x0)*wf; out[1] = y0; out[2] = z0 + (tz - z0)*wf; }
  const tmp = [0, 0, 0];
  // ---- one step of time (dt), in substeps ----
  const lamH = new Float64Array(m), lamD = new Float64Array(m), lamS = new Float64Array(ne);
  // spatial hash of the skin's faces (rebuilt each substep)
  const cell = opt.cell || 8, hashN = 1 << 16, hHead = new Int32Array(hashN), hNext = new Int32Array(nb*96), hFace = new Int32Array(nb*96);
  const hk = (ix, iy, iz) => (((ix*73856093) ^ (iy*19349663) ^ (iz*83492791)) >>> 0) & (hashN - 1);
  let contacts = 0, frictionOn = true;
  let hashLost = 0;
  function buildHash(){ hHead.fill(-1); let c = 0; const g = Math.max(tau, maxPen);
    for(let f = 0; f < nb; f++){ const a = B[3*f], b = B[3*f + 1], d = B[3*f + 2];
      const x0 = Math.min(x[3*a], x[3*b], x[3*d]) - g, x1 = Math.max(x[3*a], x[3*b], x[3*d]) + g, y0 = Math.min(x[3*a + 1], x[3*b + 1], x[3*d + 1]) - g, y1 = Math.max(x[3*a + 1], x[3*b + 1], x[3*d + 1]) + g, z0 = Math.min(x[3*a + 2], x[3*b + 2], x[3*d + 2]) - g, z1 = Math.max(x[3*a + 2], x[3*b + 2], x[3*d + 2]) + g;
      for(let ix = Math.floor(x0/cell); ix <= Math.floor(x1/cell); ix++) for(let iy = Math.floor(y0/cell); iy <= Math.floor(y1/cell); iy++) for(let iz = Math.floor(z0/cell); iz <= Math.floor(z1/cell); iz++){
        if(c >= hFace.length){ hashLost++; continue; } const h = hk(ix, iy, iz); hFace[c] = f; hNext[c] = hHead[h]; hHead[h] = c; c++; } } }
  // distance from point p to triangle (a, b, c) in an array A: closest point's barycentric weights
  function closest(A, px, py, pz, a, b, c, out){ const ax = A[3*a], ay = A[3*a + 1], az = A[3*a + 2], abx = A[3*b] - ax, aby = A[3*b + 1] - ay, abz = A[3*b + 2] - az, acx = A[3*c] - ax, acy = A[3*c + 1] - ay, acz = A[3*c + 2] - az, apx = px - ax, apy = py - ay, apz = pz - az;
    const d1 = abx*apx + aby*apy + abz*apz, d2 = acx*apx + acy*apy + acz*apz; if(d1 <= 0 && d2 <= 0){ out[0] = 1; out[1] = 0; out[2] = 0; return; }
    const bpx = px - A[3*b], bpy = py - A[3*b + 1], bpz = pz - A[3*b + 2], d3 = abx*bpx + aby*bpy + abz*bpz, d4 = acx*bpx + acy*bpy + acz*bpz; if(d3 >= 0 && d4 <= d3){ out[0] = 0; out[1] = 1; out[2] = 0; return; }
    const vc = d1*d4 - d3*d2; if(vc <= 0 && d1 >= 0 && d3 <= 0){ const t = d1/(d1 - d3); out[0] = 1 - t; out[1] = t; out[2] = 0; return; }
    const cpx = px - A[3*c], cpy = py - A[3*c + 1], cpz = pz - A[3*c + 2], d5 = abx*cpx + aby*cpy + abz*cpz, d6 = acx*cpx + acy*cpy + acz*cpz; if(d6 >= 0 && d5 <= d6){ out[0] = 0; out[1] = 0; out[2] = 1; return; }
    const vb = d5*d2 - d1*d6; if(vb <= 0 && d2 >= 0 && d6 <= 0){ const t = d2/(d2 - d6); out[0] = 1 - t; out[1] = 0; out[2] = t; return; }
    const va = d3*d6 - d5*d4; if(va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0){ const t = (d4 - d3)/((d4 - d3) + (d5 - d6)); out[0] = 0; out[1] = 1 - t; out[2] = t; return; }
    const den = 1/(va + vb + vc), vv = vb*den, ww = vc*den; out[0] = 1 - vv - ww; out[1] = vv; out[2] = ww; }
  const bc = [0, 0, 0], bc0 = [0, 0, 0];
  function solveContacts(){ buildHash(); contacts = 0;
    for(const i of BV){ const px = x[3*i], py = x[3*i + 1], pz = x[3*i + 2], ix = Math.floor(px/cell), iy = Math.floor(py/cell), iz = Math.floor(pz/cell);
      for(let c = hHead[hk(ix, iy, iz)]; c >= 0; c = hNext[c]){ const f = hFace[c], a = B[3*f], b = B[3*f + 1], d = B[3*f + 2]; if(a === i || b === i || d === i) continue;
        closest(x, px, py, pz, a, b, d, bc); const qx = bc[0]*x[3*a] + bc[1]*x[3*b] + bc[2]*x[3*d], qy = bc[0]*x[3*a + 1] + bc[1]*x[3*b + 1] + bc[2]*x[3*d + 1], qz = bc[0]*x[3*a + 2] + bc[1]*x[3*b + 2] + bc[2]*x[3*d + 2];
        // the face's outward normal
        const ux = x[3*b] - x[3*a], uy = x[3*b + 1] - x[3*a + 1], uz = x[3*b + 2] - x[3*a + 2], vx = x[3*d] - x[3*a], vy = x[3*d + 1] - x[3*a + 1], vz = x[3*d + 2] - x[3*a + 2];
        let nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx; const nl = Math.hypot(nx, ny, nz); if(nl < 1e-9) continue; nx /= nl; ny /= nl; nz /= nl;
        const dx = px - qx, dy = py - qy, dz = pz - qz, sd = dx*nx + dy*ny + dz*nz;
        if(sd >= tau || sd < -maxPen) continue;
        // only where the point lies over the face (not beside it), within a little
        const lat = Math.hypot(dx - sd*nx, dy - sd*ny, dz - sd*nz); if(lat > .2) continue;
        // not neighbours at rest (unless the two sides of a closed cleft)
        if(!(cf[i] && cf[a] && cf[i] === -cf[a])){ closest(X0, X0[3*i], X0[3*i + 1], X0[3*i + 2], a, b, d, bc0);
          const rx = X0[3*i] - (bc0[0]*X0[3*a] + bc0[1]*X0[3*b] + bc0[2]*X0[3*d]), ry = X0[3*i + 1] - (bc0[0]*X0[3*a + 1] + bc0[1]*X0[3*b + 1] + bc0[2]*X0[3*d + 1]), rz = X0[3*i + 2] - (bc0[0]*X0[3*a + 2] + bc0[1]*X0[3*b + 2] + bc0[2]*X0[3*d + 2]);
          // (near at rest: only if the point then stood in front of that face with a gap, as the two walls of a fold do; on the same stretch
          // of skin it lies in the face's plane or behind it)
          if(rx*rx + ry*ry + rz*rz < Rex*Rex){ const ux = X0[3*b] - X0[3*a], uy = X0[3*b + 1] - X0[3*a + 1], uz = X0[3*b + 2] - X0[3*a + 2], vx = X0[3*d] - X0[3*a], vy = X0[3*d + 1] - X0[3*a + 1], vz = X0[3*d + 2] - X0[3*a + 2];
            const mx = uy*vz - uz*vy, my = uz*vx - ux*vz, mz = ux*vy - uy*vx, ml = Math.hypot(mx, my, mz) || 1, rsd = (rx*mx + ry*my + rz*mz)/ml, rl2 = rx*rx + ry*ry + rz*rz - rsd*rsd;
            if(!(rsd > foldGap && rl2 < .04)) continue; } }
        // push apart along the normal, shared by inverse mass
        const C = tau - sd, wi = w[i], wa = w[a]*bc[0]*bc[0], wb = w[b]*bc[1]*bc[1], wd = w[d]*bc[2]*bc[2], ws = wi + wa + wb + wd; if(ws <= 0) continue;
        const l = C/ws; contacts++;
        x[3*i] += nx*l*wi; x[3*i + 1] += ny*l*wi; x[3*i + 2] += nz*l*wi;
        for(const [j, bj] of [[a, bc[0]], [b, bc[1]], [d, bc[2]]]){ const k = -l*w[j]*bj; x[3*j] += nx*k; x[3*j + 1] += ny*k; x[3*j + 2] += nz*k; }
        // friction: take out the sliding since the start of the substep, up to mu times the push
        if(frictionOn && muF > 0){ const qpx = bc[0]*xp[3*a] + bc[1]*xp[3*b] + bc[2]*xp[3*d], qpy = bc[0]*xp[3*a + 1] + bc[1]*xp[3*b + 1] + bc[2]*xp[3*d + 1], qpz = bc[0]*xp[3*a + 2] + bc[1]*xp[3*b + 2] + bc[2]*xp[3*d + 2];
          const qx2 = bc[0]*x[3*a] + bc[1]*x[3*b] + bc[2]*x[3*d], qy2 = bc[0]*x[3*a + 1] + bc[1]*x[3*b + 1] + bc[2]*x[3*d + 1], qz2 = bc[0]*x[3*a + 2] + bc[1]*x[3*b + 2] + bc[2]*x[3*d + 2];
          let rx = (x[3*i] - xp[3*i]) - (qx2 - qpx), ry = (x[3*i + 1] - xp[3*i + 1]) - (qy2 - qpy), rz = (x[3*i + 2] - xp[3*i + 2]) - (qz2 - qpz); const rn = rx*nx + ry*ny + rz*nz; rx -= rn*nx; ry -= rn*ny; rz -= rn*nz;
          const rt = Math.hypot(rx, ry, rz); if(rt > 1e-9){ const k = Math.min(1, muF*C/rt), fl = k/ws; x[3*i] -= rx*fl*wi; x[3*i + 1] -= ry*fl*wi; x[3*i + 2] -= rz*fl*wi;
            for(const [j, bj] of [[a, bc[0]], [b, bc[1]], [d, bc[2]]]){ const kk = fl*w[j]*bj; x[3*j] += rx*kk; x[3*j + 1] += ry*kk; x[3*j + 2] += rz*kk; } } }
      } } }
  function solveTets(dt2){
    for(let e = 0; e < m; e++){ const i0 = T[4*e], i1 = T[4*e + 1], i2 = T[4*e + 2], i3 = T[4*e + 3], D = Dinv, o = 9*e;
      const w0 = w[i0], w1 = w[i1], w2 = w[i2], w3 = w[i3]; if(w0 + w1 + w2 + w3 === 0 || skip[e]) continue;
      // deformation gradient F = Ds Dm^-1
      const a1 = x[3*i1] - x[3*i0], a2 = x[3*i2] - x[3*i0], a3 = x[3*i3] - x[3*i0], b1 = x[3*i1 + 1] - x[3*i0 + 1], b2 = x[3*i2 + 1] - x[3*i0 + 1], b3 = x[3*i3 + 1] - x[3*i0 + 1], c1 = x[3*i1 + 2] - x[3*i0 + 2], c2 = x[3*i2 + 2] - x[3*i0 + 2], c3 = x[3*i3 + 2] - x[3*i0 + 2];
      const F00 = a1*D[o] + a2*D[o + 3] + a3*D[o + 6], F01 = a1*D[o + 1] + a2*D[o + 4] + a3*D[o + 7], F02 = a1*D[o + 2] + a2*D[o + 5] + a3*D[o + 8];
      const F10 = b1*D[o] + b2*D[o + 3] + b3*D[o + 6], F11 = b1*D[o + 1] + b2*D[o + 4] + b3*D[o + 7], F12 = b1*D[o + 2] + b2*D[o + 5] + b3*D[o + 8];
      const F20 = c1*D[o] + c2*D[o + 3] + c3*D[o + 6], F21 = c1*D[o + 1] + c2*D[o + 4] + c3*D[o + 7], F22 = c1*D[o + 2] + c2*D[o + 5] + c3*D[o + 8];
      // the shape term C_D = |F| and the volume term C_H = det F - gamma, solved together (a 2 x 2 system: solved one after the other
      // they do not balance at the rest shape, and the tissue would never sit still)
      const CD = Math.sqrt(F00*F00 + F01*F01 + F02*F02 + F10*F10 + F11*F11 + F12*F12 + F20*F20 + F21*F21 + F22*F22), r = 1/(CD || 1);
      const H00 = F11*F22 - F12*F21, H01 = F12*F20 - F10*F22, H02 = F10*F21 - F11*F20, H10 = F02*F21 - F01*F22, H11 = F00*F22 - F02*F20, H12 = F01*F20 - F00*F21, H20 = F01*F12 - F02*F11, H21 = F02*F10 - F00*F12, H22 = F00*F11 - F01*F10;
      const CH = F00*H00 + F01*H01 + F02*H02 - gam[e];
      // gradients (dC/dF Dm^-T): node k = 1..3 uses row k-1 of Dm^-1; node 0 the negative sum
      const d0 = D[o], d1 = D[o + 1], d2 = D[o + 2], d3 = D[o + 3], d4 = D[o + 4], d5 = D[o + 5], d6 = D[o + 6], d7 = D[o + 7], d8 = D[o + 8];
      const p1x = (F00*d0 + F01*d1 + F02*d2)*r, p1y = (F10*d0 + F11*d1 + F12*d2)*r, p1z = (F20*d0 + F21*d1 + F22*d2)*r;
      const p2x = (F00*d3 + F01*d4 + F02*d5)*r, p2y = (F10*d3 + F11*d4 + F12*d5)*r, p2z = (F20*d3 + F21*d4 + F22*d5)*r;
      const p3x = (F00*d6 + F01*d7 + F02*d8)*r, p3y = (F10*d6 + F11*d7 + F12*d8)*r, p3z = (F20*d6 + F21*d7 + F22*d8)*r;
      const p0x = -p1x - p2x - p3x, p0y = -p1y - p2y - p3y, p0z = -p1z - p2z - p3z;
      const q1x = H00*d0 + H01*d1 + H02*d2, q1y = H10*d0 + H11*d1 + H12*d2, q1z = H20*d0 + H21*d1 + H22*d2;
      const q2x = H00*d3 + H01*d4 + H02*d5, q2y = H10*d3 + H11*d4 + H12*d5, q2z = H20*d3 + H21*d4 + H22*d5;
      const q3x = H00*d6 + H01*d7 + H02*d8, q3y = H10*d6 + H11*d7 + H12*d8, q3z = H20*d6 + H21*d7 + H22*d8;
      const q0x = -q1x - q2x - q3x, q0y = -q1y - q2y - q3y, q0z = -q1z - q2z - q3z;
      const aDt = aD[e]/dt2, aHt = aH[e]/dt2;
      const A11 = w0*(p0x*p0x + p0y*p0y + p0z*p0z) + w1*(p1x*p1x + p1y*p1y + p1z*p1z) + w2*(p2x*p2x + p2y*p2y + p2z*p2z) + w3*(p3x*p3x + p3y*p3y + p3z*p3z) + aDt;
      const A22 = w0*(q0x*q0x + q0y*q0y + q0z*q0z) + w1*(q1x*q1x + q1y*q1y + q1z*q1z) + w2*(q2x*q2x + q2y*q2y + q2z*q2z) + w3*(q3x*q3x + q3y*q3y + q3z*q3z) + aHt;
      const A12 = w0*(p0x*q0x + p0y*q0y + p0z*q0z) + w1*(p1x*q1x + p1y*q1y + p1z*q1z) + w2*(p2x*q2x + p2y*q2y + p2z*q2z) + w3*(p3x*q3x + p3y*q3y + p3z*q3z);
      const r1 = -CD - aDt*lamD[e], r2 = -CH - aHt*lamH[e], det = A11*A22 - A12*A12; if(Math.abs(det) < 1e-30) continue;
      const lD = (r1*A22 - r2*A12)/det, lH = (A11*r2 - A12*r1)/det; lamD[e] += lD; lamH[e] += lH;
      x[3*i0] += w0*(p0x*lD + q0x*lH); x[3*i0 + 1] += w0*(p0y*lD + q0y*lH); x[3*i0 + 2] += w0*(p0z*lD + q0z*lH);
      x[3*i1] += w1*(p1x*lD + q1x*lH); x[3*i1 + 1] += w1*(p1y*lD + q1y*lH); x[3*i1 + 2] += w1*(p1z*lD + q1z*lH);
      x[3*i2] += w2*(p2x*lD + q2x*lH); x[3*i2 + 1] += w2*(p2y*lD + q2y*lH); x[3*i2 + 2] += w2*(p2z*lD + q2z*lH);
      x[3*i3] += w3*(p3x*lD + q3x*lH); x[3*i3 + 1] += w3*(p3y*lD + q3y*lH); x[3*i3 + 2] += w3*(p3z*lD + q3z*lH); } }
  function solveSkin(dt2){ const al = aS/dt2;
    for(let k = 0; k < ne; k++){ const a = sE[2*k], b = sE[2*k + 1], wa = w[a], wb = w[b]; if(wa + wb === 0) continue;
      const dx = x[3*b] - x[3*a], dy = x[3*b + 1] - x[3*a + 1], dz = x[3*b + 2] - x[3*a + 2], l = Math.hypot(dx, dy, dz), C = l - sL[k];
      if(C <= 0){ lamS[k] = 0; continue; }   // (skin does not resist being shortened: it folds)
      const dl = (-C - al*lamS[k])/(wa + wb + al); lamS[k] += dl; const nx = dx/l, ny = dy/l, nz = dz/l;
      x[3*a] -= nx*dl*wa; x[3*a + 1] -= ny*dl*wa; x[3*a + 2] -= nz*dl*wa; x[3*b] += nx*dl*wb; x[3*b + 1] += ny*dl*wb; x[3*b + 2] += nz*dl*wb; } }
  function solveBend(dt2){ if(Dskin <= 0) return;
    for(let k = 0; k < nbe; k++){ if(aB[k] < 0) continue; const i1 = bE[4*k + 2], i2 = bE[4*k + 3], i3 = bE[4*k], i4 = bE[4*k + 1], W = [w[i1], w[i2], w[i3], w[i4]]; if(W[0] + W[1] + W[2] + W[3] === 0) continue;
      const th = dihedral(x, k, true); if(isNaN(th)) continue; let C = th - th0[k]; if(C > Math.PI) C -= 2*Math.PI; else if(C < -Math.PI) C += 2*Math.PI;
      const al = aB[k]/dt2; let den = al; for(let j = 0; j < 4; j++) den += W[j]*(gB[3*j]*gB[3*j] + gB[3*j + 1]*gB[3*j + 1] + gB[3*j + 2]*gB[3*j + 2]); if(den < 1e-12) continue;
      const dl = (-C - al*lamB[k])/den; lamB[k] += dl; const I = [i1, i2, i3, i4];
      for(let j = 0; j < 4; j++){ const i = I[j], q = W[j]*dl; x[3*i] += q*gB[3*j]; x[3*i + 1] += q*gB[3*j + 1]; x[3*i + 2] += q*gB[3*j + 2]; } } }
  function step(dt, sub, damp){ const h = dt/sub, h2 = h*h; damp = damp === undefined ? 8 : damp;
    for(let s = 0; s < sub; s++){
      for(let i = 0; i < n; i++){ xp[3*i] = x[3*i]; xp[3*i + 1] = x[3*i + 1]; xp[3*i + 2] = x[3*i + 2];
        if(w[i] === 0){ target(i, tmp); x[3*i] = tmp[0]; x[3*i + 1] = tmp[1]; x[3*i + 2] = tmp[2]; continue; }
        const k = Math.exp(-damp*h); v[3*i] *= k; v[3*i + 1] *= k; v[3*i + 2] *= k;
        x[3*i] += h*v[3*i]; x[3*i + 1] += h*v[3*i + 1]; x[3*i + 2] += h*v[3*i + 2]; }
      lamH.fill(0); lamD.fill(0); lamS.fill(0); lamB.fill(0);
      solveTets(h2); solveSkin(h2); solveBend(h2); solveContacts();
      for(let i = 0; i < n; i++){ if(w[i] === 0){ v[3*i] = v[3*i + 1] = v[3*i + 2] = 0; continue; } v[3*i] = (x[3*i] - xp[3*i])/h; v[3*i + 1] = (x[3*i + 1] - xp[3*i + 1])/h; v[3*i + 2] = (x[3*i + 2] - xp[3*i + 2])/h; } } }
  // the tissue's state: largest volume change and the count of inverted tetrahedra
  function stats(){ let inv = 0, maxJ = 0, minJ = 9; for(let e = 0; e < m; e++){ if(skip[e]) continue; const i0 = T[4*e], i1 = T[4*e + 1], i2 = T[4*e + 2], i3 = T[4*e + 3];
      const a = [x[3*i1] - x[3*i0], x[3*i1 + 1] - x[3*i0 + 1], x[3*i1 + 2] - x[3*i0 + 2]], b = [x[3*i2] - x[3*i0], x[3*i2 + 1] - x[3*i0 + 1], x[3*i2 + 2] - x[3*i0 + 2]], c = [x[3*i3] - x[3*i0], x[3*i3 + 1] - x[3*i0 + 1], x[3*i3 + 2] - x[3*i0 + 2]];
      const vol = (a[0]*(b[1]*c[2] - b[2]*c[1]) - a[1]*(b[0]*c[2] - b[2]*c[0]) + a[2]*(b[0]*c[1] - b[1]*c[0]))/6, J = vol/V0[e]; if(J <= 0) inv++; if(J > maxJ) maxJ = J; if(J < minJ) minJ = J; }
    return {inverted:inv, minJ, maxJ, contacts, hashLost}; }
  return {x, v, n, m, nSkip, setAngle:a => { ang = a; }, step, stats, BV, cf, friction:on => { frictionOn = on; }}; }
return {make, TISSUE};
})();
if(typeof module !== "undefined") module.exports = VSOFT;
