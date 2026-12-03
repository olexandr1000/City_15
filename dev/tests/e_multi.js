// several men in turn: open, ejaculate, step afterwards once, next man. What grows, and how slow does it get?
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright'); const N=+(process.argv[2]||5), AFTER=process.argv[3]!=='noafter';
(async()=>{const b=await chromium.launch({args:['--enable-precise-memory-info','--js-flags=--expose-gc']});const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message)); p.on('crash',()=>console.log('PAGE CRASHED'));
const cdp=await ctx.newCDPSession(p); await cdp.send('Performance.enable');
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const ids=await p.evaluate(N=>{ setSpeed(0); window.__cv=0; const ce=document.createElement.bind(document); document.createElement=function(t){ if(String(t).toLowerCase()==='canvas'){ window.__cv++; const c=ce.apply(document,arguments); (window.__cvs=window.__cvs||[]).push(c); return c; } return ce.apply(document,arguments); };
  const P=CanvasRenderingContext2D.prototype; window.__px=0; const gi=P.getImageData; P.getImageData=function(){ window.__px+=arguments[2]*arguments[3]; return gi.apply(this,arguments); };
  return G.citizens.filter(c=>c.alive&&!c.gone&&!isF(c)&&c.rp&&c.age>=20&&c.age<50&&!excised(c)).slice(0,N).map(c=>c.cid); }, N);
const met=async tag=>{ await p.evaluate(()=>{ if(window.gc){gc();gc();} }); await p.waitForTimeout(200); const m=(await cdp.send('Performance.getMetrics')).metrics.reduce((o,x)=>(o[x.name]=x.value,o),{});
  const s=await p.evaluate(()=>({HFC:HFC.size, HFL:HFL.size, HFH:HFH.size, HFS:HFS.size, EJC:typeof EJC!=='undefined'?EJC.size:-1, cvMade:window.__cv, cvDom:document.querySelectorAll('canvas').length, cvMPx:Math.round((window.__cvs||[]).concat([...document.querySelectorAll('canvas')]).filter((c,i,a)=>a.indexOf(c)===i).reduce((s,c)=>s+c.width*c.height,0)/1e5)/10, imgDom:document.querySelectorAll('img,image').length, pre:document.getElementById('hfpre')?document.getElementById('hfpre').innerHTML.length:-1, J:HFJ.size, st:HFSTAT.n}));
  console.log(tag, 'heapMB', Math.round(m.JSHeapUsedSize/1e6), 'nodes', m.Nodes, JSON.stringify(s)); };
await met('start');
for(let i=0;i<ids.length;i++){ await p.evaluate(cid=>{ CSEL=cid; CTAB="repro"; location.hash='#citizens'; refresh(true); }, ids[i]); await p.waitForTimeout(300);
  await p.evaluate(()=>{ const b=document.querySelector('[data-gyv="ext"]'); if(b) b.click(); }); await p.waitForTimeout(2500);
  const t0=Date.now(); await p.evaluate(()=>document.querySelector('[data-ejv="1"]').click()); for(let k=0;k<200;k++){ if(await p.evaluate(()=>EJRUN&&EJRUN.go)) break; await p.waitForTimeout(100); } const tStart=Date.now()-t0;
  // frame time while it runs
  const fr=await p.evaluate(()=>new Promise(res=>{ let n=0, mx=0, l=performance.now(), t0=l; (function f(now){ n++; if(now-l>mx) mx=now-l; l=now; if(now-t0<3000) requestAnimationFrame(f); else res({fps:+(n/3).toFixed(1), worst:Math.round(mx)}); })(l); }));
  for(let k=0;k<200;k++){ if(await p.evaluate(()=>EJRUN&&EJRUN.done)) break; await p.waitForTimeout(250); }
  if(AFTER){ await p.waitForTimeout(3000); await p.evaluate(()=>{ const b=document.querySelector('[data-eaf="1"]'); if(b) b.click(); }); await p.waitForTimeout(4000); }
  await met(`man ${i+1} start ${tStart}ms fps ${fr.fps} worst ${fr.worst}ms`); }
await p.evaluate(()=>{ location.hash='#command'; refresh(true); }); await p.waitForTimeout(4000); await met('left');
console.log('errors', errs.slice(0,3), await p.evaluate(()=>EJERR.slice(0,200))); await b.close();})();
