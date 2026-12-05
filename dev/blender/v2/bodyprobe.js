const VV = require('./vulva.js'), VANAT = require('./anat.js');
const V = VV.make(Object.assign({}, VANAT.REF, {fat:27, abd:10}), {}), B0 = V.B0;
// usage: node bodyprobe.js <height z> : across 34-38 mm out at that height, the surface of each side's field, of the body alone and of the pad
const z = +(process.argv[2] || 20);
const surf = (f, x) => { let y = 160, prev = f([x, y, z]); for(y = 159; y > -60; y -= 1){ const v = f([x, y, z]); if(v < 0 && prev >= 0){ let a = y, b = y + 1; for(let k = 0; k < 40; k++){ const m = (a + b)/2; if(f([x, m, z]) < 0) a = m; else b = m; } return (a + b)/2; } prev = v; } return NaN; };
for(let x = 34.5; x <= 38.01; x += .25){
  const yp = surf(p => V.field(p, 1), x), yn = surf(p => V.field(p, -1), x), yb = surf(p => B0.sdfSide(p, 1), x), ybn = surf(p => B0.sdfSide(p, -1), x), yd = surf(p => V.majField(p, 1), x);
  const p = [x, yp, z];
  console.log(x.toFixed(2), 'field+', yp.toFixed(3), 'field-', yn.toFixed(3), 'body+', yb.toFixed(3), 'body-', ybn.toFixed(3), 'pad', yd.toFixed(2), 'thighD', B0.thighD(p, 1).toFixed(2), 'd0', B0.sdfSide(p, 1).toFixed(3), 'dm', V.majField(p, 1).toFixed(2));
}
