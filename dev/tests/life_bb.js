// Bladder and bowel: two days lived diligently give a realistic urine output (about 1-3 L), stool (about 80-220 g a day, mostly normal
// form) and no accidents; never going gives accidents. Conditions change it: cystitis shrinks capacity and burns, a large prostate leaves a
// weak stream and urine behind, dysentery makes stool watery, late pregnancy shrinks capacity, opioids slow the gut, dehydration darkens the
// urine. The toilet window (pass water, open the bowels, wipe, wash hands, flush), dirty hands lowering hygiene, an unflushed toilet upsetting
// the flat, a leak at climax with a weak pelvic floor, toilets around the city (a factory stall, a corner outdoors, the cell bucket), and
// flatmates going when their own bodies need to.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ const out={}, start=(f)=>{ newGame('sandbox'); const c=G.citizens.find(f); G.mode='life'; G.player=c.cid; G.pAl={}; enter(); window.toast=()=>{}; invOf(c).eat=true; for(let i=0;i<61;i++) step(); setSpeed(0); return c; };
  // two days, going when needed
  let c=start(x=>x.alive&&!x.cp&&x.age>=25&&x.age<45&&x.job==='factory'), urine=0, voids=0, bms=0, stool=0, ks=[], acc=0, wc={};
  const wrap=bbUseNpc; window.bbUseNpc=x=>{ wc[x.cid]=(wc[x.cid]||0)+1; return wrap(x); };
  for(let i=0;i<2880;i++){ const h=Math.floor(((G.t+1)%1440)/60); G.pAct=G.policy.times.includes(h)?'queue':(h>=8&&h<18)?'work':(h>=22||h<6)?'sleep':null; step(); if(G.pAcc){ acc++; G.pAcc=null; }
    if((bbUrge(c)>65&&c.ag.act!=='sleep')||(c.ag.act==='sleep'&&bbOf(c).wake)){ const q=bbPee(c); urine+=q.ml; voids++; } if(bbBowel(c)>45&&c.ag.act!=='sleep'){ const q=bbPoo(c); if(q.g){ bms++; stool+=q.g; ks.push(q.k); } } }
  window.bbUseNpc=wrap; out.day={urine:Math.round(urine/2), voids:voids/2, bms:bms/2, stool:Math.round(stool/2), ks:ks.join(''), acc, flatWc:Object.values(wc).map(v=>v/2)};
  // never going
  c=start(x=>x.alive&&!x.cp&&x.age>=25&&x.age<45); acc=0; for(let i=0;i<1440;i++){ step(); if(G.pAcc){ acc++; if(acc===1){ refresh(true); out.accScene=!$('#modal').hidden&&/hold it|wet|let go|too late|escapes/.test(($('#mbody h4')||{}).textContent||''); closeModal(); } G.pAcc=null; } } out.neverAcc=acc;
  // conditions
  c=start(x=>x.alive&&!x.cp&&x.sex==='F'&&x.age>=22&&x.age<40); const B=bbOf(c), cap0=bbCap(c); c.rp.dx.uti={sev:.6,since:0,known:true,days:2}; out.utiCap=bbCap(c)<cap0*.75; B.u=250; out.utiBurn=bbPee(c).out.some(t=>/burn|sting/i.test(t)); delete c.rp.dx.uti;
  c.rp.preg={d:28*7}; out.pregCap=bbCap(c)<cap0*.75; delete c.rp.preg;
  c.hyd=1.5; B.u=300; out.dark=bbPee(c).out.some(t=>/dark|amber/.test(t)); c.hyd=0;
  const tc0=bbTc(c); c.drug=c.drug||{}; c.drug.morphium={dep:.2,tol:.1,uses:3,last:G.t-60,od:0}; out.opioidSlow=bbTc(c)>tc0*1.6; delete c.drug.morphium;
  c.sick=true; c.dis='dys'; B.rec=10; B.col=200; for(let i=0;i<600;i++) bbMinute(c); out.dysLoose=B.k>=5.5; c.sick=false; c.dis=null;
  // a large prostate
  const m=start(x=>x.alive&&!x.cp&&x.sex==='M'&&x.age>=50); m.rp.dx.bph={sev:.6,since:0,known:true}; const Bm=bbOf(m); Bm.u=400; const pq=bbPee(m); out.bph=Bm.u>80&&pq.out.some(t=>/weak stream/.test(t));
  // the toilet window
  c=start(x=>x.alive&&!x.cp&&x.age>=25&&x.age<45); const U=lhUnit(c); for(const q of lhPeople(U)) if(!isPlayer(q)){ q.ag.act='home'; G.fl[q.cid]={rm:'r'+q.froom,d:'resting',k:'rest',until:G.t+500}; } G.pRoom='r'+c.froom;
  const Bc=bbOf(c); Bc.u=bbCap(c)*.8; Bc.rec=180; Bc.k=4; const hy0=c.hyg; lhAct('toilet'); out.twOpen=!!TW&&TW.kind==='wc'&&!$('#modal').hidden;
  twAct('pee'); twAct('poo'); twAct('wipe:paper'); out.twLog=TW.log.length>=3; twAct('leave'); out.handsDirty=c.hyg<hy0; out.emptied=Bc.u<60&&Bc.rec<60;
  G.policy.water='shut'; Bc.u=300; lhAct('toilet'); twAct('pee'); const aff0=lhPeople(U).filter(q=>!isPlayer(q)).map(q=>lhAff(q,c)); twAct('leave'); out.unflushed=!!U.wcDirty; G.policy.water='open';
  // a leak at climax: full bladder, weak pelvic floor
  const f=start(x=>x.alive&&!x.cp&&x.sex==='F'&&x.age>=35&&x.age<50); f.rp.p=4; let leaks=0; for(let i=0;i<60;i++){ const Bf=bbOf(f); Bf.u=bbCap(f)*.9; const u0=Bf.u; bbClimax(f,()=>{}); if(Bf.u<u0) leaks++; } out.climaxLeaks=leaks;
  // toilets around the city
  lpGo('lockers'); lpDo('toilet'); out.stall=TW&&TW.kind==='stall'; twAct('leave'); lpGo('streets'); lpDo('corner'); out.corner=TW&&TW.kind==='outside'; twAct('leave');
  detain(f,'test'); step(); refresh(true); out.bucket=LPL[lpHere(f)].do.includes('bucket');
  return out; });
console.log(JSON.stringify(r));
const d=r.day, normal=d.ks.split('').filter(k=>k>='3'&&k<='5').length>=Math.ceil(d.ks.length/2);
const ok=d.urine>=1100&&d.urine<=3000&&d.voids>=3&&d.voids<=11&&d.stool>=70&&d.stool<=230&&d.bms>=.5&&normal&&d.acc<=1&&d.flatWc.every(v=>v>=2&&v<=13)&&r.neverAcc>=2&&r.accScene
  &&r.utiCap&&r.utiBurn&&r.pregCap&&r.dark&&r.opioidSlow&&r.dysLoose&&r.bph&&r.twOpen&&r.twLog&&r.handsDirty&&r.emptied&&r.unflushed&&r.climaxLeaks>=3&&r.stall&&r.corner&&r.bucket&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
