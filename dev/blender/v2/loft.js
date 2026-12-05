// The surface engine: one continuous skin built as a loft of cross-sections, with pockets.
// The skin of the region is one sheet: from the inner thigh over the outer labium, down into the groove beside it, up the outer face of
// the inner labium, over its free edge, down its inner face, across the vestibule to the midline, and the same on the other side. Each
// cross-section (a "station") is a chain of control points; stations follow each other from the lower abdomen over the mons and the vulva,
// across the perineum and the anus, up the cleft between the buttocks. Columns sit at fixed places along each chain and rows at fixed
// places between stations, so every woman, pose and moment has the same vertices: shapes, states and touch are just new positions.
// The deep parts (the vagina, the anus, the urethra, the space under the hood) are pockets: a block of the grid is cut out and a patch of
// rings is joined to the block's edge, running into the body.
var VLOFT = (function(){
"use strict";
const EPS = 1e-6;
// centripetal Catmull-Rom between p1 and p2 (no loops or overshoot where control points bunch up, which the folds need)
function crc(p0, p1, p2, p3, t, o, oi){
  const d01 = Math.sqrt(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])) + EPS, d12 = Math.sqrt(Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2])) + EPS, d23 = Math.sqrt(Math.hypot(p3[0] - p2[0], p3[1] - p2[1], p3[2] - p2[2])) + EPS;
  const t1 = d01, t2 = t1 + d12, t3 = t2 + d23, tt = t1 + t*d12;
  for(let a = 0; a < 3; a++){
    const A1 = ((t1 - tt)*p0[a] + tt*p1[a])/t1, A2 = ((t2 - tt)*p1[a] + (tt - t1)*p2[a])/d12, A3 = ((t3 - tt)*p2[a] + (tt - t2)*p3[a])/d23;
    const B1 = ((t2 - tt)*A1 + tt*A2)/t2, B2 = ((t3 - tt)*A2 + (tt - t1)*A3)/(t3 - t1);
    o[oi + a] = ((t2 - tt)*B1 + (tt - t1)*B2)/d12; }
}
// extend a chain at its ends (a ghost point mirrored through the end) so the end segments have neighbours
const ghost = (a, b) => [2*a[0] - b[0], 2*a[1] - b[1], 2*a[2] - b[2]];

// ---- layout: built once. cols: per side, from the midline outward, the number of columns in each control segment; rows: per interval
// between stations, the number of rows; holes: blocks of cells to cut out, each with a pocket of rings ----
function layout(spec){
  const segs = spec.cols, K = segs.length + 1;                 // control points per side, the midline one included
  const sideCols = []; segs.forEach((n, k) => { for(let i = 0; i < n; i++) sideCols.push([k, i/n]); }); sideCols.push([segs.length - 1, 1]);
  // columns of the full row: the left side mirrored (from the outer edge in to the midline), then the right side out
  const colSeg = [], colT = [], colSide = [];
  for(let i = sideCols.length - 1; i >= 1; i--){ colSeg.push(sideCols[i][0]); colT.push(sideCols[i][1]); colSide.push(-1); }
  colSeg.push(0); colT.push(0); colSide.push(0);
  for(let i = 1; i < sideCols.length; i++){ colSeg.push(sideCols[i][0]); colT.push(sideCols[i][1]); colSide.push(1); }
  const NC = colSeg.length, MID = (NC - 1)/2;
  const rowSt = [], rowT = []; spec.rows.forEach((n, j) => { for(let r = 0; r < n; r++){ rowSt.push(j); rowT.push(r/n); } }); rowSt.push(spec.rows.length - 1); rowT.push(1);
  const NR = rowSt.length, NS = spec.rows.length + 1;
  // holes, and the cells that stay
  const dead = new Uint8Array((NR - 1)*(NC - 1)), holes = [];
  for(const h of spec.holes || []){ const c0 = MID + h.c[0], c1 = MID + h.c[1], r0 = h.r[0], r1 = h.r[1];
    for(let r = r0; r < r1; r++) for(let c = c0; c < c1; c++) dead[r*(NC - 1) + c] = 1;
    // the rim: round the block's edge, starting at its top-left corner, along the top (anterior) edge, down the right, back along the
    // bottom, up the left
    const rim = []; for(let c = c0; c < c1; c++) rim.push(r0*NC + c); for(let r = r0; r < r1; r++) rim.push(r*NC + c1); for(let c = c1; c > c0; c--) rim.push(r1*NC + c); for(let r = r1; r > r0; r--) rim.push(r*NC + c0);
    holes.push({name:h.name, c0, c1, r0, r1, rim, rings:h.rings, split:h.split, pole:h.pole !== false}); }
  // vertices: the grid, then each pocket's rings (and pole)
  let nv = NR*NC; for(const h of holes){ h.v0 = nv; nv += h.rings*h.rim.length + (h.pole ? 1 : 0); }
  const idx = [];
  const quad = (a, b, c, d) => { idx.push(a, b, d, b, c, d); };
  for(let r = 0; r < NR - 1; r++) for(let c = 0; c < NC - 1; c++) if(!dead[r*(NC - 1) + c]){ const a = r*NC + c; quad(a, a + 1, a + NC + 1, a + NC); }
  for(const h of holes){ const L = h.rim.length, ring = k => k === 0 ? h.rim : Array.from({length:L}, (_, i) => h.v0 + (k - 1)*L + i);
    for(let k = 0; k < h.rings; k++){ const A = ring(k), B = ring(k + 1); for(let i = 0; i < L; i++){ const j = (i + 1) % L; quad(A[i], A[j], B[j], B[i]); } }
    if(h.pole){ const A = ring(h.rings), p = h.v0 + h.rings*L; for(let i = 0; i < L; i++) idx.push(A[i], A[(i + 1) % L], p); } }
  // which grid vertices are used at all (the ones inside a hole are not)
  const used = new Uint8Array(nv); for(const i of idx) used[i] = 1;
  return {spec, K, NC, NR, NS, MID, colSeg, colT, colSide, rowSt, rowT, holes, nv, idx:Uint32Array.from(idx), used, dead};
}
// ---- evaluate: stations is an array of NS stations; each station is {L:[K points], R:[K points]} (point 0 of both is the midline) ----
function evaluate(Lo, stations, out, pockets){
  const {K, NC, NR, NS, colSeg, colT, colSide, rowSt, rowT} = Lo;
  out = out || new Float32Array(Lo.nv*3);
  // each control point's track through the stations, interpolated to every row
  const chainL = [], chainR = [], row = new Float32Array(K*3), tmp = [0, 0, 0];
  const st = (j, side, k) => { j = Math.max(0, Math.min(NS - 1, j)); return stations[j][side][k]; };
  const rowPts = (r, side) => { const j = rowSt[r], t = rowT[r], pts = [];
    for(let k = 0; k < K; k++){ const p1 = st(j, side, k), p2 = st(j + 1, side, k), p0 = j > 0 ? st(j - 1, side, k) : ghost(p1, p2), p3 = j + 2 < NS ? st(j + 2, side, k) : ghost(p2, p1);
      if(t === 0){ pts.push(p1.slice()); continue; } if(t === 1){ pts.push(p2.slice()); continue; }
      crc(p0, p1, p2, p3, t, tmp, 0); pts.push(tmp.slice()); } return pts; };
  for(let r = 0; r < NR; r++){ const PL = rowPts(r, "L"), PR = rowPts(r, "R");
    // the midline point is shared: the average of the two sides' midline points
    const m = [(PL[0][0] + PR[0][0])/2, (PL[0][1] + PR[0][1])/2, (PL[0][2] + PR[0][2])/2]; PL[0] = m; PR[0] = m;
    for(let c = 0; c < NC; c++){ const side = colSide[c], P = side < 0 ? PL : PR, k = colSeg[c], t = colT[c], o = 3*(r*NC + c);
      if(side === 0){ out[o] = m[0]; out[o + 1] = m[1]; out[o + 2] = m[2]; continue; }
      const p1 = P[k], p2 = P[k + 1], p0 = k > 0 ? P[k - 1] : (side < 0 ? PR[1] : PL[1]), p3 = k + 2 < K ? P[k + 2] : ghost(p2, p1);
      if(t === 0){ out[o] = p1[0]; out[o + 1] = p1[1]; out[o + 2] = p1[2]; } else if(t === 1){ out[o] = p2[0]; out[o + 1] = p2[1]; out[o + 2] = p2[2]; }
      else crc(p0, p1, p2, p3, t, out, o); } }
  // pockets: each pocket's shape function places its rings from its rim
  for(const h of Lo.holes){ const f = pockets && pockets[h.name]; if(!f) continue; const L = h.rim.length;
    const rim = h.rim.map(i => [out[3*i], out[3*i + 1], out[3*i + 2]]);
    for(let k = 1; k <= h.rings; k++) for(let i = 0; i < L; i++){ const p = f(rim, i, k/h.rings, h), o = 3*(h.v0 + (k - 1)*L + i); out[o] = p[0]; out[o + 1] = p[1]; out[o + 2] = p[2]; }
    if(h.pole){ const p = f(rim, -1, 1, h), o = 3*(h.v0 + h.rings*L); out[o] = p[0]; out[o + 1] = p[1]; out[o + 2] = p[2]; } }
  return out;
}
function normals(Lo, P, out){ out = out || new Float32Array(Lo.nv*3); out.fill(0); const I = Lo.idx;
  for(let f = 0; f < I.length; f += 3){ const a = 3*I[f], b = 3*I[f + 1], c = 3*I[f + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx; out[a] += nx; out[a + 1] += ny; out[a + 2] += nz; out[b] += nx; out[b + 1] += ny; out[b + 2] += nz; out[c] += nx; out[c + 1] += ny; out[c + 2] += nz; }
  for(let i = 0; i < out.length; i += 3){ const n = Math.hypot(out[i], out[i + 1], out[i + 2]) || 1; out[i] /= n; out[i + 1] /= n; out[i + 2] /= n; } return out; }
return {layout, evaluate, normals, crc};
})();
if(typeof module !== "undefined") module.exports = VLOFT;
