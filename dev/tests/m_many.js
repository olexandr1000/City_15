// walk through many people's views and watch what accumulates: live DOM nodes, JS heap, renderer stores, picture handles
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright'); const N=+(process.argv[2]||30), SEX=process.argv[3]||'F';
(async()=>{const b=await chromium.launch({args:['--enable-precise-memory-info','--js-flags=--expose-gc']});const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message)); p.on('crash',()=>console.log('PAGE CRASHED'));
const cdp=await ctx.newCDPSession(p); await cdp.send('Performance.enable');
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const ids=await p.evaluate(([N,SEX])=>{ setSpeed(0); window.__u=new Set(); const cu=URL.createObjectURL.bind(URL), ru=URL.revokeObjectURL.bind(URL); URL.createObjectURL=x=>{ const u=cu(x); window.__u.add(u); return u; }; URL.revokeObjectURL=u=>{ window.__u.delete(u); return ru(u); };
  return G.citizens.filter(c=>c.alive&&!c.gone&&(SEX==='F'?isF(c):!isF(c))&&c.rp&&c.age>=20&&c.age<60&&!excised(c)).slice(0,N).map(c=>c.cid); },[N,SEX]);
const seqF=['[data-gyv="vulva"]','[data-vvz="1"]','[data-vvp="part"]','[data-gyv="cervix"]','[data-exv2="spec"]','[data-exv2="wide"]','[data-gyv="vulva"]','[data-vvz="0"]','[data-vvp="rest"]'], seqM=['[data-gyv="ext"]','[data-extv="0"]','[data-vvz="1"]','[data-extv="1"]','[data-vvz="0"]','[data-extv="live"]'];
const met=async(i)=>{ await p.evaluate(()=>{ if(window.gc){ gc(); gc(); } }); await p.waitForTimeout(150); const m=(await cdp.send('Performance.getMetrics')).metrics.reduce((o,x)=>(o[x.name]=x.value,o),{}); const s=await p.evaluate(()=>({S:HFS.size,H:HFH.size,C:HFC.size,L:HFL.size,J:HFJ.size,u:window.__u.size,n:HFSTAT.n,skip:HFSTAT.skip,fail:HFSTAT.fail,hs:[...HFH.values()].reduce((a,x)=>a+x.S.length,0),det:[...HFS.values()].filter(g=>!g.isConnected).length}));
  console.log(i, 'nodes', m.Nodes, 'heapMB', Math.round(m.JSHeapUsedSize/1e6), 'docs', m.Documents, JSON.stringify(s)); };
await met('start');
for(let i=0;i<ids.length;i++){ await p.evaluate(cid=>{ CSEL=cid; CTAB="repro"; location.hash='#citizens'; refresh(true); }, ids[i]); await p.waitForTimeout(120);
  for(const s of (SEX==='F'?seqF:seqM)){ await p.evaluate(s=>{ const b=document.querySelector(s); if(b) b.click(); }, s); await p.waitForTimeout(i%3===0?700:i%3===1?150:40); }
  if(i%5===4||i===ids.length-1){ for(let k=0;k<40;k++){ if(await p.evaluate(()=>!HFRUN&&!HFJ.size)) break; await p.waitForTimeout(250); } await met(i+1); } }
await p.waitForTimeout(9000); await met('idle'); console.log('errors', errs.slice(0,3)); await b.close();})();
