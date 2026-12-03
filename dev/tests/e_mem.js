// leaving a man's ejaculation: real time on press, everything purged when his view closes, tab, person or screen
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const ids=await p.evaluate(()=>{ setSpeed(3); return G.citizens.filter(c=>c.alive&&!c.gone&&!isF(c)&&c.rp&&c.age>=20&&c.age<50&&!excised(c)).slice(0,2).map(c=>c.cid); });
const st=()=>p.evaluate(()=>({speed:G.speed, EJV:!!EJV, RUN:!!EJRUN, GEO:!!EJGEO, EJC:EJC.size, HFC:[...HFC.values()].map(e=>e.o).join(","), HFH:[...HFH.keys()].map(k=>k.split(".")[0]).join(","), pre:(document.getElementById('hfpre')||{}).innerHTML?.length||0, ejw:!!document.querySelector('.ejw'), toast:[...document.querySelectorAll('#toast div')].map(x=>x.textContent).join('|')}));
const open=async cid=>{ await p.evaluate(cid=>{ CSEL=cid; CTAB="repro"; location.hash='#citizens'; refresh(true); }, cid); await p.waitForTimeout(300); await p.evaluate(()=>{ const b=document.querySelector('[data-gyv="ext"]'); if(b) b.click(); }); await p.waitForTimeout(2500); };
await open(ids[0]); console.log('open A', ids[0], JSON.stringify(await st()));
await p.evaluate(()=>document.querySelector('[data-ejv="1"]').click()); await p.waitForTimeout(200); console.log('pressed', JSON.stringify(await st()));
for(let k=0;k<300;k++){ if(await p.evaluate(()=>EJRUN&&EJRUN.done)) break; await p.waitForTimeout(100); } await p.waitForTimeout(1500); console.log('done', JSON.stringify(await st()));
// another tab of the same file
await p.evaluate(()=>{ CTAB="body"; drawDossier(); }); await p.waitForTimeout(2600); console.log('body tab', JSON.stringify(await st()));
await p.evaluate(()=>{ CTAB="repro"; drawDossier(); }); await p.waitForTimeout(1500); console.log('back to repro', JSON.stringify(await st()));
// ejaculate again, then open another man
await p.evaluate(()=>{ const b=document.querySelector('[data-gyv="ext"]'); if(b) b.click(); }); await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-ejv="1"]').click()); await p.waitForTimeout(3000); console.log('again', JSON.stringify(await st()));
await open(ids[1]); console.log('open B', ids[1], JSON.stringify(await st()));
await p.evaluate(()=>{ location.hash='#command'; }); await p.waitForTimeout(2600); console.log('command screen', JSON.stringify(await st()));
console.log('errors', JSON.stringify(errs), 'EJERR', await p.evaluate(()=>EJERR.slice(0,200))); await b.close(); })();
