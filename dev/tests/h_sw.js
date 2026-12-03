// rapid switching between the external views and the examination: how many pictures are made, how many abandoned, the longest stall, memory
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright'); const PHONE=process.argv[2]==='phone';
(async()=>{const b=await chromium.launch({args:['--enable-precise-memory-info','--js-flags=--expose-gc']});const p=await b.newPage(PHONE?{...devices['iPhone 13']}:{viewport:{width:1280,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message)); p.on('crash',()=>console.log('PAGE CRASHED'));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
await p.evaluate(()=>{ setSpeed(0); const c=G.citizens.find(c=>c.alive&&!c.gone&&isF(c)&&c.rp&&c.age>=22&&c.age<40&&!excised(c)); CSEL=c.cid; CTAB="repro"; location.hash='#citizens'; refresh(true);
  window.__cv=0; const ce=document.createElement.bind(document); document.createElement=function(t){ if(String(t).toLowerCase()==='canvas') window.__cv++; return ce.apply(document,arguments); };
  window.__lag=0; let last=performance.now(); (function tick(){ const n=performance.now(); if(n-last>window.__lag) window.__lag=n-last; last=n; setTimeout(tick,0); })(); });
await p.waitForTimeout(400);
const seq=['[data-gyv="vulva"]','[data-vvz="1"]','[data-vvp="part"]','[data-vvp="strain"]','[data-gyv="cervix"]','[data-exv2="spec"]','[data-exv2="wide"]','[data-gyv="vulva"]','[data-vvz="0"]','[data-vvp="rest"]','[data-vvz="1"]','[data-gyv="cervix"]','[data-exv2="spec"]','[data-gyv="vulva"]','[data-vvp="part"]','[data-gyv="cervix"]','[data-exv2="wide"]','[data-exv2="spec"]'];
const t0=Date.now(); let miss=[];
for(let round=0;round<3;round++) for(const s of seq){ const ok=await p.evaluate(s=>{ const b=document.querySelector(s); if(b){ b.click(); return true; } return false; }, s); if(!ok) miss.push(s); await p.waitForTimeout(round===1?40:150); }
const mid=await p.evaluate(()=>({st:HFSTAT, q:HFJ.size, run:!!HFRUN, cv:window.__cv, lag:Math.round(window.__lag), heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0, pool:HFPOOL.a.length, cache:HFC.size, slots:HFL.size}));
for(let i=0;i<60;i++){ if(await p.evaluate(()=>!HFRUN&&!HFJ.size)) break; await p.waitForTimeout(250); }
const end=await p.evaluate(()=>{ const pn=[...document.querySelectorAll('[data-gyp]')].find(x=>!x.hidden); const g=pn&&pn.querySelector('g[data-hf]'); return {st:HFSTAT, cv:window.__cv, lag:Math.round(window.__lag), shown:pn&&pn.dataset.gyp, lit:!!(g&&g.querySelector('image')), src:!!(g&&g.querySelector('[data-hfh]')), heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0}; });
await p.waitForTimeout(7000); const idle=await p.evaluate(()=>({pool:HFPOOL.a.length, cvw:HFCV?HFCV.width:-1, heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0}));
// game running: the tab is redrawn again and again
await p.evaluate(()=>{ window.__lag=0; setSpeed(3); }); const n0=await p.evaluate(()=>HFSTAT.n); await p.waitForTimeout(9000); const run=await p.evaluate(()=>{ setSpeed(0); const pn=[...document.querySelectorAll('[data-gyp]')].find(x=>!x.hidden); const g=pn&&pn.querySelector('g[data-hf]'); return {n:HFSTAT.n, skip:HFSTAT.skip, lag:Math.round(window.__lag), lit:!!(g&&g.querySelector('image')), t:G.t}; });
console.log(JSON.stringify({ms:Date.now()-t0, miss:[...new Set(miss)], mid, end, idle, n0, run}), 'errors', errs.slice(0,3)); await b.close();})();
