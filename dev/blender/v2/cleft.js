const VBODY=require('./body.js'), VANAT=require('./anat.js'); const B=VBODY.make(Object.assign({},VANAT.REF,{fat:+(process.argv[2]||27)}));
for(const z of [20,60,100,140,160,180,200]){ let back=0; for(let x=0;x<=120;x+=4){ let lo=0,hi=300; for(let i=0;i<26;i++){const m=(lo+hi)/2; if(B.sdfSide([x,-m,z],1)<0) lo=m; else hi=m;} back=Math.max(back,lo); }
  let lo=0,hi=300; for(let i=0;i<26;i++){const m=(lo+hi)/2; if(Math.min(B.sdfSide([0.2,-m,z],1),B.sdfSide([-0.2,-m,z],-1))<0) lo=m; else hi=m;}
  process.stdout.write('z'+z+' groove '+(back-lo).toFixed(0)+'  '); } console.log();
