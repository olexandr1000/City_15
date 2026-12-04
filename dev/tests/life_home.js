// The home: a communal flat. The city re-housed at the start of a life (each block a shared flat, families together, strangers in with them);
// flatmates living minute by minute (rest, the kitchen, the washroom, the toilet, sleep, a queue when it is taken); intimacy among the adults
// decided in the moment through the sex system (never a minor); walking in on someone, looking through a gap (adults only, it stirs you),
// being walked in on at the basin with no door; talking, sharing food; the masturbation window's walk-ins are adults only; the rooms and
// needs views; and the dispatcher's city keeps its old addresses.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ const out={}; out.dispFlats=!!G.flats; out.dispApt=/^Unit \d+$/.test((G.citizens.find(x=>!x.cp)||{}).apt||'');
  newGame('sandbox'); let c=null; for(const x of G.citizens){ if(!x.alive||x.cp||x.age<20) continue; const pr=partnerOf(x); if(pr&&pr.block===x.block&&pr.age>=18){ c=G.citizens.find(y=>y.alive&&!y.cp&&y.block===x.block&&y!==x&&y!==pr&&y.age>=20); if(c) break; } }
  G.mode='life'; G.player=c.cid; G.pAl={}; CSEL=c.cid; enter(); window.toast=()=>{}; for(let i=0;i<61;i++) step();
  const U=lhUnit(c), all=G.citizens.filter(x=>x.alive&&!x.gone&&!x.cp); out.housed=all.every(x=>x.flat&&G.flats[x.flat]); out.unitSize=lhPeople(U).length;
  out.partnersShare=all.filter(x=>partnerOf(x)&&partnerOf(x).block===x.block&&partnerOf(x).alive&&!partnerOf(x).gone&&!partnerOf(x).cp).every(x=>x.flat===partnerOf(x).flat&&x.froom===partnerOf(x).froom);
  // three days in the flat: the states seen, nothing sexual for anyone under 18; encounters entered in the moment carry their own time
  const seen={}; let minor=false, enc=0; const real=sxEncounter; window.sxEncounter=(a,b2,k,ctx={})=>{ if(ctx.t!==undefined) enc++; return real(a,b2,k,ctx); };
  for(let i=0;i<1440*3;i++){ step(); for(const x of lhPeople(U)){ if(isPlayer(x)) continue; const S=lhAt(x); seen[S.k]=(seen[S.k]||0)+1; if((S.k==='sex'||S.k==='solo')&&x.age<18) minor=true; } }
  window.sxEncounter=real; out.states=Object.keys(seen).sort().join(','); out.minor=minor; out.enc=enc;
  // walking in on someone on the toilet
  setSpeed(0); for(const q of lhPeople(U)) if(!isPlayer(q)){ q.ag.act='home'; G.fl[q.cid]={rm:'r'+q.froom,d:'resting',k:'rest',until:G.t+500}; }
  const z=lhPeople(U).find(y=>!isPlayer(y)&&y.age>=18), a0=lhAff(z,c); G.fl[z.cid]={rm:'wc',d:'on the toilet',k:'wc',until:G.t+30}; U.doors.wc='door'; G.pRoom='corr'; location.hash='#here'; route(); lhGoRoom('wc');
  out.doorOpts=[...document.querySelectorAll('[data-lev]')].map(x=>x.dataset.lev).join(','); document.querySelector('[data-lev="open"]').click(); out.walkin=/on the toilet/.test(($('#mbody h4')||{}).textContent||''); document.querySelector('[data-lev="out"]').click(); out.affDrop=lhAff(z,c)<a0;
  // a couple behind a curtain: the gap, and what it does to you
  const x=lhPeople(U).find(y=>!isPlayer(y)&&partnerOf(y)&&partnerOf(y).flat===y.flat&&y.age>=18&&partnerOf(y).age>=18), y=partnerOf(x); x.ag.act=y.ag.act='home'; x.ag.lock=y.ag.lock=G.t+120; x.det=y.det=false; U.rooms[x.froom].door='curtain';
  for(const [a,o] of [[x,y],[y,x]]) G.fl[a.cid]={rm:'r'+x.froom,d:'in bed together',k:'sex',with:o.cid,until:G.t+20}; G.pRoom='corr'; const ar0=c.rp.arous||0; lhGoRoom('r'+x.froom);
  out.peekOpt=!!document.querySelector('[data-lev="peek"]'); document.querySelector('[data-lev="peek"]').click(); for(let i=0;i<3;i++){ const bb=document.querySelector('[data-lev="more"]'); if(bb) bb.click(); } const bb2=document.querySelector('[data-lev="go"]'); if(bb2) bb2.click(); if(!$('#modal').hidden) closeModal(); out.aroused=(c.rp.arous||0)>ar0;
  // washing with no door: a flatmate walks in
  U.doors.wash='none'; G.pRoom='r'+c.froom; for(const q of lhPeople(U)) if(!isPlayer(q)){ G.fl[q.cid]={rm:'r'+q.froom,d:'resting',k:'rest',until:G.t+1}; }
  const realP=lhPick; window.lhPick=()=>({rm:'wash',d:'washing',k:'wash',until:G.t+10}); lhAct('wfull'); window.lhPick=realP; out.walkedIn=/walks in on you/.test(($('#mbody h4')||{}).textContent||''); if(!$('#modal').hidden) document.querySelector('[data-lev]').click();
  // talking and sharing food
  const t=lhPeople(U).find(q=>!isPlayer(q)&&q.age>=18); t.ag.act='home'; G.fl[t.cid]={rm:'kit',d:'eating',k:'kit',until:G.t+60}; G.pRoom='kit'; invAdd('bar',{kc:400},'pk'); const fk=()=>invFood().reduce((s,i)=>s+(i.kc??INV[i.k].kc??0),0), f0=fk(), ate0=t.ate||0; lhTalk(t.cid,'share'); out.shared=(t.ate||0)>ate0&&fk()<f0; closeModal();
  // the masturbation window at home: only adults may walk in
  MS=null; msStart(); out.msKinAdults=!!MS&&MS.kin.every(q=>q.age>=18); MS=null; closeModal();
  // the views
  G.pLens='needs'; G.pNeed='body'; refresh(true); out.needs=document.querySelectorAll('#lhere [data-lha]').length; G.pLens='rooms'; G.pRoom='corr'; refresh(true); out.doors=document.querySelectorAll('#lhere .ldoor').length;
  return out; });
console.log(JSON.stringify(r));
const ok=!r.dispFlats&&r.dispApt&&r.housed&&r.unitSize>=3&&r.partnersShare&&/kit/.test(r.states)&&/rest/.test(r.states)&&/sleep/.test(r.states)&&/wc/.test(r.states)&&!r.minor&&r.doorOpts.includes('knock')&&r.walkin&&r.affDrop&&r.peekOpt&&r.aroused&&r.walkedIn&&r.shared&&r.msKinAdults&&r.needs>=4&&r.doors>=1&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
