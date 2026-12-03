const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--enable-precise-memory-info','--js-flags=--expose-gc']});const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message)); p.on('crash',()=>console.log('PAGE CRASHED'));
const cdp=await ctx.newCDPSession(p); await cdp.send('Performance.enable'); const nodes=async()=>{ await p.evaluate(()=>{ if(window.gc){gc();gc();} }); const m=(await cdp.send('Performance.getMetrics')).metrics.reduce((o,x)=>(o[x.name]=x.value,o),{}); return {nodes:m.Nodes, heap:Math.round(m.JSHeapUsedSize/1e6)}; };
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const ids=await p.evaluate(()=>{ setSpeed(0); const L=G.citizens.filter(c=>c.alive&&!c.gone&&!isF(c)&&c.rp&&c.age>=20&&c.age<50&&!excised(c)); CSEL=L[2].cid; CTAB="repro"; location.hash='#citizens'; refresh(true); return [L[2].cid,L[5].cid]; });
await p.waitForTimeout(400); await p.click('[data-gyv="ext"]'); await p.waitForTimeout(300);
// 1. frame rate while it runs
await p.click('[data-ejv="1"]'); await p.evaluate(()=>{ window.__f=0; window.__mx=0; let l=performance.now(); (function t(n){ window.__f++; if(n-l>window.__mx) window.__mx=n-l; l=n; requestAnimationFrame(t); })(l); }); await p.waitForTimeout(4000);
const fr=await p.evaluate(()=>({frames:window.__f, worst:Math.round(window.__mx), t:EJRUN&&+EJRUN.t.toFixed(1)})); console.log('1 frames in 4 s', JSON.stringify(fr));
// 2. the game running: the pane is redrawn under it
await p.evaluate(()=>setSpeed(3)); await p.waitForTimeout(6000); const r2=await p.evaluate(()=>{ setSpeed(0); const cv=document.querySelector('canvas[data-ejf]'); return {run:!!EJRUN, t:EJRUN&&+EJRUN.t.toFixed(1), done:EJRUN&&EJRUN.done, same:EJRUN&&EJRUN.cvF===cv, cw:cv&&cv.width, mode:!!document.querySelector('.ejw')}; }); console.log('2 game running', JSON.stringify(r2));
for(let i=0;i<60;i++){ await p.waitForTimeout(500); if(await p.evaluate(()=>EJRUN&&EJRUN.done)) break; } await p.waitForTimeout(1200);
const r3=await p.evaluate(()=>{ const cv=document.querySelector('canvas[data-ejf]'), d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>20) n++; return {done:EJRUN.done, painted:n, txt:(document.querySelector('[data-ejt]').textContent||'').slice(0,60)}; }); console.log('3 finished', JSON.stringify(r3));
// 3b. a redraw after it has finished: the picture comes back
await p.evaluate(()=>{ refresh(true); }); await p.waitForTimeout(1500); const r3b=await p.evaluate(()=>{ const cv=document.querySelector('canvas[data-ejf]'); if(!cv) return {gone:true}; const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>20) n++; return {painted:n, txt:(document.querySelector('[data-ejt]').textContent||'').length}; }); console.log('3b after redraw', JSON.stringify(r3b));
// 4. again and again, then slow motion, then away
console.log('4 before', JSON.stringify(await nodes())); for(let i=0;i<8;i++){ await p.click('[data-ejv="1"]'); await p.waitForTimeout(2500); } await p.click('[data-ejv="2"]'); await p.waitForTimeout(2500); console.log('4 after 9 runs', JSON.stringify(await nodes()), await p.evaluate(()=>EJRUN?EJRUN.land.length:-1));
await p.click('[data-extv="0"]'); await p.waitForTimeout(600); console.log('5 left by Soft', await p.evaluate(()=>JSON.stringify({run:!!EJRUN, ejv:EJV, mode:!!document.querySelector('.ejw')})));
await p.click('[data-ejv="1"]'); await p.waitForTimeout(800); await p.evaluate(cid=>{ CSEL=cid; refresh(true); }, ids[1]); await p.waitForTimeout(4500); console.log('6 other man', await p.evaluate(()=>JSON.stringify({run:!!EJRUN, mode:!!document.querySelector('.ejw')})), JSON.stringify(await nodes()));
// 7. under 18: no button, no simulation
console.log('7 minor', await p.evaluate(()=>{ const m=G.citizens.find(c=>c.alive&&!isF(c)&&c.rp&&c.age>=22&&!excised(c)), x=JSON.parse(JSON.stringify(m)); x.cid='400017'; x.age=17; EJV={cid:x.cid}; const h=rpSvg(x,'ext'); EJV=null; return JSON.stringify({ctl:extCtl(x).includes('data-ejv'), html:h.replace(/<[^>]+>/g,'').trim().slice(0,40), plan:ejPlan(x,5), prof:ejProfile(x)}); }));
console.log('errors', errs.slice(0,4)); await b.close();})();
