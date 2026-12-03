// fixes from documenting: hydrosalpinx no longer shown as "Hydrocele" (new and old saves), one torsion roll at the real rate,
// and the assault chart shows the attacker's arousal level from their recorded state (victim: fear only; no orgasm)
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); const out={};
  // 1. hydrosalpinx
  const w=G.citizens.find(c=>c.alive&&!c.gone&&c.sex==='F'&&c.rp&&c.age>=20&&c.age<40&&!c.cp); w.rp.tube=w.rp.tube||{L:0,R:0}; w.rp.tube.L=.95; for(let i=0;i<1440*2;i++) step();
  out.hsalp=!!w.rp.dx.hsalp; out.hydroF=!!w.rp.dx.hydro; out.rdxName=RDX.hsalp&&RDX.hsalp.n; out.hydroName=RDX.hydro.n;
  CSEL=w.cid; CTAB='repro'; VIEW='citizens'; RENDER.citizens(true); w.rp.dx.hsalp.known=true; RENDER.citizens(true); const t=document.getElementById('dossier').innerText; const rt=reproTab(w); out.fileSaysHydrocele=/Hydrocele/.test(rt); out.fileSaysHydrosalpinx=/Hydrosalpinx/.test(rt); out.dxKeys=Object.keys(w.rp.dx).join(',');
  // old save: a woman with the old key
  const d=JSON.parse(JSON.stringify(G)); const w2=d.citizens.find(c=>c.cid===w.cid); w2.rp.dx.hydro=w2.rp.dx.hsalp; delete w2.rp.dx.hsalp; const d2=keyFix(d); const w3=d2.citizens.find(c=>c.cid===w.cid); out.oldSaveFixed=!!w3.rp.dx.hsalp&&!w3.rp.dx.hydro;
  // 3. torsion: men under 25 for 60 days x many trials, counted
  out.torsionSrc=(organM+'').match(/chance\(a < 25 \? ([^ ]+) : ([^)]+)\)/).slice(1).join(' / '); out.reproMHasTorsion=/torsion/i.test(reproM+'');
  // 2. an assault record: attacker's line from their state, victim's fear only
  const m=G.citizens.find(c=>c.alive&&!c.gone&&c.sex==='M'&&c.rp&&c.age>=20&&!c.cp&&!excised(c)), v=G.citizens.find(c=>c.alive&&!c.gone&&c.sex==='F'&&c.rp&&c.age>=20&&!c.cp&&c!==w);
  saEvent(m, v, 'home'); const rec=v.rp.sx.find(x=>x.kind==='assault'); const S=rec.sim; const cA=sxCurves(S, m.cid), cV=sxCurves(S, v.cid);
  const arr=x=>Array.isArray(x)?x:(x.A||x.a||x.ar||[]); out.curveKeys=Object.keys(cA).join(','); 
  const A=(cA.A||[]).map(q=>Array.isArray(q)?q[1]:q), V=(cV.A||[]).map(q=>Array.isArray(q)?q[1]:q);
  out.attacker=[Math.min(...A),Math.max(...A)].map(x=>Math.round(x*100)/100); out.victimMax=Math.max(...V); out.ej=S.ej; out.stA=S.st[m.cid];
  out.orgasms=JSON.stringify(S.or||{}); out.why=/No orgasm is recorded/.test(sxRecordHtml?sxRecordHtml(v, rec):'' );
  // the same attacker with a stimulant and high desire, then exhausted, drunk on morphium and in pain
  const S2=JSON.parse(JSON.stringify(S)); S2.st[m.cid]={...S2.st[m.cid], d:1.8, intox:['redline'], fat:10, pain:0}; const S3=JSON.parse(JSON.stringify(S)); S3.st[m.cid]={...S3.st[m.cid], d:.4, intox:['morphium'], fat:80, pain:60};
  const pk=s=>Math.round(Math.max(...(sxCurves(s, m.cid).A||[]).map(q=>Array.isArray(q)?q[1]:q))*100)/100; out.peakHigh=pk(S2); out.peakLow=pk(S3);
  window.__rec=[v.cid, rec.id]; return out; });
console.log(JSON.stringify(r));
await p.evaluate(()=>openSxRecord(window.__rec[0], window.__rec[1])); await p.waitForTimeout(600); await p.screenshot({path:__OUT+'assault_record.png', fullPage:false});
console.log('errors', JSON.stringify(errs)); await b.close(); })();
