const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
await p.evaluate(()=>{ setSpeed(0); const L=G.citizens.filter(c=>c.alive&&!c.gone&&!isF(c)&&c.rp&&c.age>=20&&c.age<50&&!excised(c)); const c=L[4]; c.rp.T=500; const Lk=lookOf(c); pfMale(c); Lk.prop=.4; CSEL=c.cid; CTAB="repro"; location.hash='#citizens'; refresh(true);
  window.__T={}; for(const n of ['ejShade','ejWarp','ejAir','ejChart','ejStep','ejRelax','ejFit','ejMotion','ejFrame']){ const f=window[n]; window.__T[n]=[0,0]; window[n]=function(){ const t=performance.now(); const r=f.apply(this,arguments); const q=window.__T[n]; q[0]+=performance.now()-t; q[1]++; return r; }; } });
await p.waitForTimeout(400); await p.click('[data-gyv="ext"]'); await p.waitForTimeout(300); await p.click('[data-ejv="1"]');
for(let i=0;i<60;i++){ if(await p.evaluate(()=>EJRUN&&EJRUN.go&&EJRUN.t>.3)) break; await p.waitForTimeout(100); }
await p.evaluate(()=>{ for(const k in window.__T) window.__T[k]=[0,0]; }); await p.waitForTimeout(5000);
console.log(await p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(window.__T).map(([k,v])=>[k,[+(v[0]/Math.max(1,v[1])).toFixed(2),v[1]]])))), errs.slice(0,2)); await b.close();})();
