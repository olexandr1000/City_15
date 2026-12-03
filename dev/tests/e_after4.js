// a weak man: the semen wells out, runs down the shaft into the hair; step through the afterwards and time each part
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
await p.evaluate(()=>{ setSpeed(0); const L=G.citizens.filter(c=>c.alive&&!c.gone&&!isF(c)&&c.rp&&c.age>=20&&c.age<45&&!excised(c)); const c=L.find(c=>hairGenes(c).dens>1)||L[3], A=andOf(c), Lk=lookOf(c); c.rp.T=520; pfMale(c); A.res=Math.max(A.res||0,300); A.lastEj=G.t-5*1440; Lk.prop=.05;
  const fa=window.ejAdvance; window.ejAdvance=function(R,a,b){ const t=performance.now(); fa(R,a,b); (window.__adv=window.__adv||[]).push(Math.round(performance.now()-t)); };
  CSEL=c.cid; CTAB="repro"; location.hash='#citizens'; refresh(true); });
await p.waitForTimeout(400); await p.click('[data-gyv="ext"]'); await p.waitForTimeout(300); await p.click('[data-ejv="1"]');
for(let i=0;i<400;i++){ if(await p.evaluate(()=>EJRUN&&EJRUN.done)) break; await p.waitForTimeout(250); } await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('.ejw').scrollIntoView()); await (await p.$('.ejw')).screenshot({path:__OUT+'ew_0.png'}); const out=[];
for(const T of [1,5,20,60]){ await p.waitForTimeout(7000); const t0=Date.now(); await p.click(`[data-eaf="${T}"]`); for(let i=0;i<300;i++){ if(await p.evaluate(()=>EJRUN&&!EJRUN.veil)) break; await p.waitForTimeout(100); } const ms=Date.now()-t0; await p.waitForTimeout(300);
  await p.evaluate(()=>document.querySelector('.ejw').scrollIntoView()); await (await p.$('.ejw')).screenshot({path:`${__OUT}ew_${T}.png`}); out.push(T+' min '+ms+' ms; zones '+await p.evaluate(()=>EJV.wz?EJV.wz.length:0)+'; '+(await p.evaluate(()=>document.querySelector('[data-ejt]').textContent)).slice(-160)); }
console.log(out.join('\n')); console.log('advance ms', await p.evaluate(()=>JSON.stringify(window.__adv)), 'err', await p.evaluate(()=>EJERR.slice(0,200)), errs.slice(0,2)); await b.close();})();
