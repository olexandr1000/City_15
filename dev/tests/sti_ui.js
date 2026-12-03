const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); for(let i=0;i<1440*4;i++) step();
  const f=G.citizens.find(c=>c.alive&&!c.gone&&isF(c)&&c.age>20&&c.age<40&&c.rp);
  stiCatch(f,"trich",null).sym=true; const h=stiCatch(f,"hsv",null); h.days=10; h.ob=G.t+5*1440; const v=stiCatch(f,"hiv",null); v.days=900; v.cd4=150;
  const A=femAnat(f).F.map(x=>x.join(': ')).filter(x=>/Herpes|Discharge/.test(x));
  const cs={truth:caseTruth(f), seed:1}; let lab=''; try{ lab=testResult(f,cs,"sti").replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');}catch(e){lab='ERR '+e.message}
  const m=G.citizens.find(c=>c.alive&&!c.gone&&!isF(c)&&c.age>20&&c.rp); stiCatch(m,"trich",null).sym=true; const mA=maleAnat(m).F.map(x=>x.join(': ')).filter(x=>/Urethritis/.test(x));
  // a typhus patient for the case list
  const t=G.citizens.find(c=>c.alive&&!c.gone&&c!==f&&c!==m); setDx(t,"typhus",.7); t.dx.typhus.d=6; const tc={truth:caseTruth(t),seed:2}; let sero=''; try{ sero=testResult(t,tc,"sero").replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');}catch(e){sero='ERR '+e.message}
  location.hash='#res'; refresh(true);
  return {A, lab, mA, truth:cs.truth.map(x=>x.k), ttruth:tc.truth.map(x=>x.k), sero};});
console.log(JSON.stringify(r,null,1));
await p.waitForTimeout(400); await p.screenshot({path:__OUT+'stiui_camps.png', fullPage:false});
const cid=await p.evaluate(()=>{ const c=canalPeople().filter(c=>c.rp&&STI_K.filter(k=>c.rp.dx[k]).length>=2)[0]; return c&&c.cid; });
const btn=await p.$(`[data-rsel="${cid}"]`); if(btn){ await btn.click(); } else { await p.click('[data-rt="people"]').catch(()=>{}); await p.waitForTimeout(200); const b2=await p.$(`[data-rsel="${cid}"]`); if(b2) await b2.click(); }
await p.waitForTimeout(400);
console.log(await p.evaluate(()=>[...document.querySelectorAll('.cond .warn')].map(e=>e.parentElement.textContent.trim()).filter(t=>/Infections/.test(t)).join(' | ')));
await p.screenshot({path:__OUT+'stiui_dossier.png'});
console.log('errors', errs.slice(0,4)); await b.close();})();
