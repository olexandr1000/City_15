const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE);await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); G.autoPause=false; __ow.fast(4); const out={};
  // refeeding
  const a=free()[0]; a.starveDays=10; a.i3=450; a.ate=2600; a.ateR=2600; const need=tdee(a); refeedCheck(a,450,need); dailyHealth(a); out.refeed={phos:Math.round(a.phos), dx:!!a.dx.refeeding, hist:a.mh.slice(-1)[0]?.x};
  // type 1 diabetic without insulin
  const d=free()[1]; d.chronic={t1d:{since:0,missed:0,due:0}}; G.med=0; for(let i=0;i<4;i++){ chronicDay(d); } out.dka={dx:d.dx.dka?Math.round(d.dx.dka.sev*100):0, glucose:glucoseOf(d,.5), alive:d.alive};
  // hypothermia: elderly, thin, heat off
  const h=free()[2]; h.age=76; h.fat=h.w*.05; h.lean=h.w-h.fat; G.policy.heat='off'; updateWeather(true); dailyHealth(h); out.hypo={core:n1(h.core), dx:!!h.dx.hypothermia, indoor:G.wx.indoor}; G.policy.heat='minimal'; updateWeather(true);
  // psychosis
  const q=free()[3]; q.sleepLow=2; q.sleep=3; let made=false; for(let i=0;i<10&&!q.dx.psychosis;i++){ q.sleepLow=2; psychDx(q,q.emo,q.traits); } out.psy={dx:!!q.dx.psychosis, incident:G.inc.some(i=>i.type==='mental'&&i.cid===q.cid)};
  // wound infection over days
  const w=free()[4]; injure(w,40,'stunstick'); w.hyg=10; for(let i=0;i<12;i++){ w.treated=false; dailyHealth(w);} out.inf={infected:Object.values(w.parts).some(x=>x.inf), sepsis:!!w.dx.sepsis};
  // labs and cognition render
  out.labs=labs(w).filter(l=>l.flag).map(l=>l.n+' '+l.v.toFixed(l.dp)+l.flag).join('; ');
  out.cog=cognition(q);
  // make a showcase citizen
  const c=free()[5]; c.nut.vitc=12; c.nut.b1=18; c.nut.iron=22; c.trauma=50; c.emo.despair=80; c.emo.hope=10; c.mc={depression:20,ptsd:10}; injure(c,30,'stunstick'); c.parts.larm.inf=true; c.parts.larm.infD=2; c.chronic={asthma:{since:0,missed:3,due:0},htn:{since:0,missed:0,due:0}}; c.sleep=4.2;
  dailyHealth(c); psychDx(c,c.emo,c.traits); c.health=calcHealth(c); CSEL=c.cid; CTAB='body'; location.hash='#citizens';
  return out; });
console.log(JSON.stringify(r,null,1));
await p.waitForTimeout(500);
for(const t of ['overview','body','mind']){ await p.evaluate(t=>{CTAB=t; drawDossier();},t); await p.waitForTimeout(100); await (await p.$('#dossier')).screenshot({path:__OUT+'h_'+t+'.png'}); }
await p.evaluate(()=>location.hash='#city'); await p.waitForTimeout(400); await p.screenshot({path:__OUT+'h_city.png',fullPage:true});
await p.evaluate(()=>location.hash='#rations'); await p.waitForTimeout(400); await p.screenshot({path:__OUT+'h_rations.png',fullPage:true});
// old v2 save upgrade
await p.evaluate(()=>{ const d=JSON.parse(JSON.stringify(G)); d.v=2; d.over=null; delete d.wx; delete d.policy.form; delete d.policy.heat; d.citizens.forEach(c=>{['nut','chronic','dx','mc','hyg','phos','core','edema','starveDays','support','mh','sleepLow','predisp'].forEach(k=>delete c[k]);}); localStorage.setItem(KEY, JSON.stringify(d)); });
const p2=await ctx.newPage(); p2.on('pageerror',e=>errs.push('p2 '+(e.stack||e.message)));
await p2.goto(__PAGE); await p2.click('#resume'); await p2.evaluate(()=>{setSpeed(0); __ow.fast(2);});
console.log('upgrade', await p2.evaluate(()=>JSON.stringify({v:G.v, nut:!!free()[0].nut, form:G.policy.form, wx:!!G.wx})));
console.log('errors',errs); await b.close();})();
