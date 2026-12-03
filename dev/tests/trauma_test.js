const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE);await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); G.autoPause=false; const out={};
  const auto=()=>{ for(const i of G.inc){ if(G.units.some(u=>u.task&&u.task.inc===i.id)) continue; const pos=postures(i); const av=G.units.filter(available).sort((a,b)=>travel(curSector(a),i.sec)-travel(curSector(b),i.sec)); const need=[]; let pw=0; for(const u of av){ if(pw>=i.diff*1.3) break; need.push(u); pw+=strength(u);} if(need.length) dispatch(i,need,pos.includes('detain')?'detain':pos[0]); } };
  const run=(days,a=true,med=true)=>{ for(let k=0;k<days*1440&&!G.over;k++){ if(k%600===0){ G.conf=Math.max(G.conf,60); G.credits=Math.max(G.credits,2000); if(med&&G.med<15) G.med+=30; } step(); if(a&&k%30===0) auto(); if(k%60===0) for(const c of living().filter(c=>c.det)){ if(c.revealed) relocate(c); else if(G.t-c.detT>600) release(c);} } };
  let acc=0, fights=0, procs=0; const d0=G.deaths.length;
  for(let d=0; d<20; d++){ run(1); acc+=G.reports[0]?0:0; }
  const A=G.citizens.flatMap(c=>(c.inj||[]).map(i=>({c,i})));
  const cnt={}; A.forEach(({i})=>{ cnt[i.k]=(cnt[i.k]||0)+1; }); const cat={}; A.forEach(({i})=>{ cat[i.cat]=(cat[i.cat]||0)+1; });
  out.injuries20={total:A.length, types:cnt, causes:cat, active:A.filter(x=>x.i.heal<1).length, infected:A.filter(x=>x.i.inf>0).length, disabled:G.citizens.filter(c=>(c.disab||[]).length).map(c=>c.disab.map(d=>d.k).join('+')), procs:(G.cmuLog||[]).length, logSample:(G.cmuLog||[]).slice(0,5).map(l=>l.proc+': '+l.what)};
  out.deaths=G.deaths.slice(0, G.deaths.length-d0).map(d=>d.cause);
  out.causeSample=A.slice(-8).map(x=>injName(x.i)+' — '+x.i.cause);
  // targeted: internal bleeding without surgery
  const t1=free()[0]; t1.inj=[]; addInjury(t1,'stab','torso',.8,'Test stabbing','assault'); recomputeParts(t1); const bleedLog=[]; for(let h=0;h<30&&t1.alive;h++){ for(let m=0;m<60;m++) step(); bleedLog.push(Math.round(t1.bloodVol)); if(h===2){ firstAid(t1,2); emergencyCare(t1); } }
  out.internal={inj:t1.inj.map(injName), bloodByHour:bleedLog.join(','), alive:t1.alive, cause:t1.cause, treatedBy:(G.cmuLog||[]).filter(l=>l.cid===t1.cid).map(l=>l.proc)};
  // targeted: dirty wound, no care, see infection and gangrene
  const t2=free()[2]; t2.inj=[]; t2.hyg=5; t2.org.immune=50; const w=addInjury(t2,'laceration','larm',.7,'Test','accident'); w.inf=.4; G.med=0; const tl=[]; for(let d=0;d<8&&t2.alive;d++){ G.med=0; run(1,false,false); tl.push(`${Math.round(w.inf*100)}${w.gang?'G':''}${t2.dx.sepsis?'S':''}`); }
  out.infection={timeline:tl.join(' '), alive:t2.alive, cause:t2.cause, disab:(t2.disab||[]).map(d=>d.k)}; G.med=40;
  // unset leg fracture in a factory worker heals crooked
  const t3=free().find(c=>c.job==='factory'); t3.inj=[]; t3.disab=[]; const f=addInjury(t3,'fracture','lleg',.6,'Test fall','accident'); f.open=false; f.bleed=0; for(let d=0;d<90&&f.heal<1;d++) healParts(t3,3); out.unset={healed:f.heal, displaced:n1(f.displaced||0), disab:(t3.disab||[]).map(d=>d.k)};
  const t4=free().find(c=>c.job==='factory'&&c!==t3); t4.inj=[]; t4.disab=[]; const f2=addInjury(t4,'fracture','lleg',.6,'Test fall','accident'); f2.open=false; f2.bleed=0; f2.tx.splint=true; for(let d=0;d<90&&f2.heal<1;d++) healParts(t4,3); out.splinted={disab:(t4.disab||[]).map(d=>d.k)};
  // zombie
  const xi=addInc('xenian',{sec:'S5'}); xi.xv='headcrab'; let z=0; for(let n=0;n<10;n++){ const before=G.inc.filter(i=>i.type==='zombie').length; const ii=addInc('xenian',{sec:'S5'}); ii.xv='headcrab'; expireInc(ii); if(G.inc.filter(i=>i.type==='zombie').length>before) z++; } out.zombies=z+'/10 headcrab attacks produced a zombie';
  // fight
  const a=free()[5], bb=free()[6]; const n0=(bb.inj||[]).length; fight(a,bb,'a stolen ration'); out.fight={victimNew:(bb.inj||[]).slice(n0).map(injName), grudge:Math.round((bb.grudge||{})[a.cid]||0), incident:G.inc.some(i=>i.type==='assault'&&i.cid===a.cid)};
  CSEL=t1.alive?t1.cid:free().find(c=>activeInj(c).length).cid; CTAB='body'; location.hash='#citizens';
  return out; });
console.log(JSON.stringify(r,null,1));
await p.waitForTimeout(500); await (await p.$('#dossier')).screenshot({path:__OUT+'tr_body.png'});
await p.evaluate(()=>location.hash='#cmu'); await p.waitForTimeout(400); await p.screenshot({path:__OUT+'tr_cmu.png'});
await p.evaluate(()=>location.hash='#city'); await p.waitForTimeout(400); const tp=await p.$('text=Trauma'); if(tp) await tp.scrollIntoViewIfNeeded(); await p.screenshot({path:__OUT+'tr_city.png'});
console.log('errors',errs.slice(0,5)); await b.close();})();
