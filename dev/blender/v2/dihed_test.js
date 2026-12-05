// check the dihedral angle's gradient (Bridson et al. 2003) against finite differences
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]], dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
function theta(x1, x2, x3, x4){ const E = sub(x4, x3), el = Math.sqrt(dot(E, E)), N1 = cr(sub(x1, x3), sub(x1, x4)), N2 = cr(sub(x2, x4), sub(x2, x3));
  const l1 = Math.sqrt(dot(N1, N1)), l2 = Math.sqrt(dot(N2, N2)), n1 = N1.map(v => v/l1), n2 = N2.map(v => v/l2); return Math.atan2(dot(cr(n1, n2), E)/el, dot(n1, n2)); }
function grad(x1, x2, x3, x4){ const E = sub(x4, x3), el = Math.sqrt(dot(E, E)), N1 = cr(sub(x1, x3), sub(x1, x4)), N2 = cr(sub(x2, x4), sub(x2, x3)), q1 = dot(N1, N1), q2 = dot(N2, N2);
  const g1 = N1.map(v => el*v/q1), g2 = N2.map(v => el*v/q2), a1 = dot(sub(x1, x4), E)/el, a2 = dot(sub(x2, x4), E)/el, b1 = dot(sub(x1, x3), E)/el, b2 = dot(sub(x2, x3), E)/el;
  const g3 = [0, 1, 2].map(k => a1*N1[k]/q1 + a2*N2[k]/q2), g4 = [0, 1, 2].map(k => -b1*N1[k]/q1 - b2*N2[k]/q2); return [g1, g2, g3, g4]; }
const X = [[0.3, 1.1, 0.2], [0.1, -0.9, 0.5], [-0.6, 0.05, 0], [0.7, -0.1, 0.1]];
const t0 = theta(...X), G = grad(...X), e = 1e-6; let maxErr = 0, sgn = 0;
for(let i = 0; i < 4; i++) for(let k = 0; k < 3; k++){ const Y = X.map(p => p.slice()); Y[i][k] += e; const fd = (theta(...Y) - t0)/e; maxErr = Math.max(maxErr, Math.abs(Math.abs(fd) - Math.abs(G[i][k]))); sgn += Math.sign(fd)*Math.sign(G[i][k]); }
console.log('theta', t0.toFixed(4), 'max |grad| error', maxErr.toExponential(2), 'sign agreement', sgn, 'of 12');
