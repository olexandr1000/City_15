// masturbation, second round: the view follows the hands (lips at rest, held apart, the hood drawn back, contractions; his foreskin, his
// ejaculation played by the ejaculation simulation), places (at home, at work, out, after curfew), interruptions answered (footsteps,
// a partner walking in and invited, Civil Protection and arrest), staying quiet, letting the body lead, unwanted memories, drink,
// soreness carried to the next day, the face-down habit, items
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const setup=async (sex,withP,act='home')=>p.evaluate(([sex,withP,act])=>{ newGame('sandbox'); const c=G.citizens.find(x=>x.alive&&!x.cp&&x.sex===sex&&x.age>=20&&x.age<40&&!excised(x)&&(withP?!!partnerOf(x):!partnerOf(x))&&!(x.chronic&&x.chronic.cad)); G.mode='life'; G.player=c.cid; G.pAct=act; G.pAl={}; G.pInv={condom:1,lube:2,jelly:2,toy:1}; G.pT0=G.t; G.pW0=c.w; CSEL=c.cid; location.hash='#you'; enter(); setSpeed(0); if(!c.ag) initAgent(c); c.ag.act=act; c.emo.despair=20; c.fear=5; c.trauma=0; const o=partnerOf(c); if(o){ if(!o.ag) initAgent(o); o.ag.act='home'; o.block=c.block; } refresh(true); return {cid:c.cid, partner:o&&o.cid}; },[sex,withP,act]);
const ev=(f,a)=>p.evaluate(f,a); const click=s=>ev(s=>{ const b=document.querySelector(s); if(!b) return false; b.click(); return true; },s);
const start=async(o={})=>ev(o=>{ MS=null; msStart(); Object.assign(MS,o.M||{}); MS.stage='on'; MS.lubeAmt=MSLU[MS.lube][0]||0; Object.assign(MS.tec,o.T||{}); msRender(); return !!MS; },o);
const run=async(n,ans)=>{ for(let i=0;i<n;i++){ const s=await ev(()=>MS&&{stage:MS.stage, ev:MS.ev&&MS.ev.k}); if(!s||s.stage!=='on') return; if(s.ev){ if(!ans) return s.ev; await click(`[data-ms="ev"][data-v="${ans[s.ev]||'stop'}"]`); continue; } await ev(()=>{ msMinute(1); msRender(); }); } };
const fin=async()=>{ await ev(()=>{ if(MS&&MS.stage==='on'){ MS.ev=null; MS.stage='after'; } if(MS&&MS.stage==='after') msEnd(''); }); const r=await ev(()=>{ const r=playerOf().rp.sx[0]; return {dur:r.dur, where:r.where, why:r.why, out:r.out}; }); await ev(()=>{ if(MS){ MS=null; } closeModal(); }); return r; };
// 1. her view by technique and stage: at rest (through the hood), the hood drawn back (direct), held apart (fingers inside), the edge
await setup('F',false); await start({M:{view:true}}); const shots=[]; 
for(const [i,[tec,ar,lube]] of [[{spot:'clitH'},.1,'none'],[{spot:'clitD'},.5,'spit'],[{spot:'inside'},.75,'lube'],[{spot:'clitH'},.95,'none']].entries()){
  await ev(([t,a,l])=>{ Object.assign(MS.tec,t); MS.ar=a; MS.lube=l; MS.lubeAmt=MSLU[l][0]; msRender(); },[tec,ar,lube]); await p.waitForTimeout(2600);
  shots.push(await ev(()=>({key:MS.vKey, lit:document.querySelectorAll('#msvh image').length, sq:!!document.querySelector('#msvh .msq')}))); await (await p.$('#msvh')).screenshot({path:__OUT+`ms2_her${i}.png`}); }
console.log('her views', JSON.stringify(shots));
await ev(()=>{ MS.ar=1.02; MS.ref=0; msMinute(1); }); await p.waitForTimeout(900); console.log('contractions', await ev(()=>({or:MS.or.length, op:document.querySelector('#msvh .msq')&&document.querySelector('#msvh .msq').style.opacity, pulse:!!MS.pulseT, log:MS.log[0]})));
await fin();
// 2. his view: the foreskin and, at orgasm, the ejaculation simulation in the window
await setup('M',false); await start({M:{view:true}, T:{focus:'glans'}}); await ev(()=>{ MS.ar=.75; MS.lastErect=1; msRender(); }); await p.waitForTimeout(2600); await (await p.$('#msvh')).screenshot({path:__OUT+'ms2_him0.png'});
await ev(()=>{ MS.ar=1.02; msMinute(1); }); await p.waitForTimeout(3500);
console.log('his ejaculation', await ev(()=>({stage:MS.stage, key:MS.vKey, ejw:!!document.querySelector('#msvh .ejw'), run:!!EJRUN, canv:document.querySelectorAll('#msvh canvas').length, txt:(document.querySelector('#msvh [data-ejt]')||{}).textContent})));
await (await p.$('#msvh')).screenshot({path:__OUT+'ms2_him_ej.png'}); await ev(()=>msEnd('cloth')); console.log('after end', await ev(()=>({EJV:!!EJV, EXTV:EXTV}))); await ev(()=>{ MS=null; closeModal(); });
// 3. places by where you are
console.log('places', JSON.stringify(await ev(()=>{ const c=playerOf(), o={}; for(const [act,h] of [['home',14],['work',10],['wander',15],['home',23]]){ c.ag.act=act; const t0=G.t; G.t=Math.floor(G.t/1440)*1440+h*60; o[act+h]=msPlaces(c); G.t=t0; } return o; })));
// 4. the plaza: footsteps, seen, reported, Civil Protection, arrest
let arrested=false, tries=0, evs={}; while(!arrested && tries<12){ tries++; await setup('M',false); await ev(()=>{ const t=Math.floor(G.t/1440)*1440+13*60; if(G.t<t) G.t=t; }); await start({M:{pl:'plaza', pos:'standing'}});
  const e=await run(40, {steps:'keep'}); await ev(()=>{ if(MS) msRender(); }); const st=await ev(()=>({ev:MS&&MS.ev&&MS.ev.k, evs:MS&&MS.evs, seen:MS&&MS.seenBy.length})); for(const k of st.evs||[]) evs[k]=(evs[k]||0)+1;
  if(st.ev==='cp') await click('[data-ms="ev"][data-v="stop"]'); const wasCp=await ev(()=>!!(MS&&MS.arrest)); const r=await fin(); arrested=await ev(()=>!!playerOf().det); if(wasCp||arrested) console.log('arrest', JSON.stringify(r), 'detained', arrested, 'viol', await ev(()=>JSON.stringify(playerOf().viol.slice(-1)))); }
console.log('plaza tries', tries, 'events', JSON.stringify(evs));
// 5. a partner walks in and is invited (asked until they agree)
await setup('F',true); let joined=false, wi=0; for(let k=0;k<30 && !joined;k++){ await ev(()=>{ const c=playerOf(), o=partnerOf(c); o.ag.act='home'; o.block=c.block; c.ag.act='home'; }); await start({M:{pl:'bed'}}); const e=await run(40); await ev(()=>{ if(MS) msRender(); });
  if(e==='walkin'){ wi++; await click('[data-ms="ev"][data-v="invite"]'); const j=await ev(()=>!!(MS&&MS.joined)); if(j){ await click('[data-ms="end"]'); joined=await ev(()=>!!PX&&PX.kind!=='solo'); console.log('invited', JSON.stringify(await ev(()=>({px:!!PX, kind:PX&&PX.kind, ar:PX&&Math.round(PX.S[playerOf().cid].ar*100), rec:playerOf().rp.sx[0].out})))); await ev(()=>{ if(PX){ PX.ended=true; PX=null; } closeModal(); }); continue; } }
  await fin(); }
console.log('walk-ins', wi, 'joined', joined);
// 6. quiet, the body leading, memories, drink
await setup('F',false); const q=[]; for(const quiet of [false,true]){ await start({M:{quiet}}); await ev(()=>{ MS.tec={...MS.tec, spot:MS.m.spot, motion:MS.m.motion, press:MS.m.press, speed:MS.m.speed}; MS.ar=.8; }); await ev(()=>msMinute(1)); q.push(await ev(()=>Math.round(MS.noise))); await fin(); }
console.log('noise loud/quiet', JSON.stringify(q));
const lead=[]; for(const auto of [false,true]){ let tot=0, n=0; for(let k=0;k<4;k++){ await start({M:{auto}, T:{spot:'labia', motion:'tap', press:0, speed:0}}); await run(40,{intr:'breathe',steps:'keep'}); const r=await ev(()=>MS.or.length?MS.or[0].at:null); if(r){ tot+=r; n++; } await fin(); } lead.push(n?Math.round(tot/n)+' min ('+n+'/4)':'none'); }
console.log('poor technique alone / body leading', JSON.stringify(lead));
await ev(()=>{ playerOf().trauma=90; }); let it; for(let k=0;k<4&&it!=='intr';k++){ if(k) await fin(); await start({}); it=await run(40); } console.log('trauma: event', it, await ev(()=>MS&&MS.ev&&MS.ev.opts.map(o=>o[1]).join('|'))); if(it==='intr') await click('[data-ms="ev"][data-v="think"]'); await fin(); await ev(()=>{ playerOf().trauma=0; });
const dr=[]; for(const bac of [0,.18]){ let tot=0,n=0; for(let k=0;k<4;k++){ await ev(b=>{ playerOf().bac=b; },bac); await start({}); await ev(()=>{ Object.assign(MS.tec,{spot:MS.m.spot, motion:MS.m.motion, press:MS.m.press, speed:MS.m.speed}); }); await run(60,{intr:'breathe'}); const r=await ev(()=>MS.or.length?MS.or[0].at:null); if(r){tot+=r;n++;} await fin(); } dr.push(n?Math.round(tot/n)+' min ('+n+'/4)':'none'); } await ev(()=>{ playerOf().bac=0; });
console.log('sober / drunk', JSON.stringify(dr));
// 7. soreness carried over; the face-down habit; items in the lists
await start({T:{spot:'labia', press:2, speed:2}}); await ev(()=>{ MS.lubeAmt=0; MS.fric=70; }); await fin(); await ev(()=>{ G.t+=600; }); await ev(()=>{ MS=null; msStart(); }); console.log('next day sore', await ev(()=>Math.round(MS.fric)), 'note', await ev(()=>/Still sore/.test(document.querySelector('#msbox').innerText))); await ev(()=>{ MS=null; closeModal(); });
await setup('M',false); for(let k=0;k<14;k++){ await start({M:{pos:'prone'}}); await run(30); await fin(); } console.log('face down x14', await ev(()=>JSON.stringify({pr:playerOf().rp.msPr, de:sdOf(playerOf()).de, out:playerOf().rp.sx.slice(0,6).map(r=>r.out.join(';'))})));
console.log('items', await ev(()=>{ msStart(); const a=document.querySelector('#msbox').innerText; const has=/Petroleum jelly/i.test(a)&&/toy/i.test(a); MS.stage='on'; msRender(); const objs=[...document.querySelectorAll('[data-ms="obj"]')].map(b=>b.innerText); G.pInv.toy=0; msRender(); const objs2=[...document.querySelectorAll('[data-ms="obj"]')].map(b=>b.innerText); MS=null; closeModal(); return JSON.stringify({setup:has, toyListed:objs.some(x=>/TOY/i.test(x)), toyGone:!objs2.some(x=>/TOY/i.test(x))}); }));
console.log('errors', JSON.stringify(errs)); await b.close(); })();
