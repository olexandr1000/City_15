const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); for(let i=0;i<1440*30;i++){ step(); if(G.med<30) G.med=30; }
  const offs=G.units.filter(u=>u.alive&&!u.gone&&u.rank!=="OTA").map(u=>({u,p:person(u)})).filter(x=>x.p&&x.p.rp);
  const rows=offs.map(({u,p})=>{ const sx=p.rp.sx||[]; return {des:u.des, lean:+custodyLean(p).toFixed(2), emp:+(p.traits.empathy).toFixed(2), castr:!!(u.aug&&u.aug.castration), custody:p.rp.custodyN||0, assaults:p.rp.saBy||0, canalVisits:sx.filter(e=>e.kind==="paid").length}; }).sort((a,b)=>b.lean-a.lean);
  const vics=G.citizens.filter(c=>c.rp&&(c.rp.sx||[]).some(e=>e.kind==="assault"&&e.why==="Sexually assaulted"));
  const ex=vics.slice(0,3).map(c=>{ const e=c.rp.sx.find(e=>e.kind==="assault"); return `${c.name} det:${c.det} | ${e.n} | ${e.where} | acts ${e.acts.join(', ')} | ${e.out.join('; ')}`; });
  const dets=G.citizens.filter(c=>c.alive&&c.det).length;
  return {dets, rows, victims:vics.length, ex, sel:vics[0]&&vics[0].cid};});
console.log(JSON.stringify(r,null,1));
if(r.sel){ await p.evaluate(cid=>{ CSEL=cid; CTAB="repro"; location.hash='#citizens'; refresh(true); }, r.sel); await p.waitForTimeout(400);
  const t=await p.evaluate(()=>{ const el=[...document.querySelectorAll('.lbl')].find(x=>x.textContent==='Sexual activity'); if(!el) return 'none'; el.scrollIntoView(); return el.parentElement.textContent.replace(/\s+/g,' ').slice(0,600); }); console.log(t); await p.screenshot({path:__OUT+'custody_ui.png'}); }
console.log('errors',errs.slice(0,3)); await b.close();})();
