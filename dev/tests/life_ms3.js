// what lies wet: spit on the fingers and its misses, rubbing spreading it, her own fluid, creaming with fingers inside (by the phase of
// her cycle), the opening and the anus stretched round a finger, what orgasm pushes out, runs by position, his penis wet with spit
// let fall from the mouth; numbers per stage and lit screenshots (dev/out/ms3_*.png)
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
const setup=async(sex,phase)=>ev(([sex,phase])=>{ newGame('sandbox'); const c=G.citizens.find(x=>x.alive&&!x.cp&&x.sex===sex&&x.age>=22&&x.age<38&&!excised(x)&&!partnerOf(x)&&(sex==='M'||(!x.rp.preg&&!x.rp.dx.thrush&&!x.rp.dx.bv&&!x.rp.dx.meno&&x.age<40))); G.mode='life'; G.player=c.cid; G.pInv={lube:2,jelly:1,toy:1}; CSEL=c.cid; location.hash='#you'; enter(); if(!c.ag) initAgent(c); c.ag.act='home'; c.trauma=0; c.emo.despair=15; c.fear=3;
  if(phase){ const R=c.rp; R.cycling=true; R.fol=R.fol||14; R.bleed=R.bleed||5; R.E2=Math.max(R.E2||0,90); R.mq=phase==='ovu'?.8:.1; R.cd=(R.fol||14)+(phase==='luteal'?6:phase==='ovu'?0:-9); }
  refresh(true); return c.cid; },[sex,phase]);
const start=(o)=>ev(o=>{ MS=null; msStart(); Object.assign(MS,o.M||{}); MS.stage='on'; Object.assign(MS.tec,o.T||{}); if(o.lube){ MS.lube=o.lube; msApply(MS,o.lube,MSDOSE[o.lube]); msSlick(MS); } msRender(); },o);
const mins=(n,t)=>ev(([n,t])=>{ if(t) Object.assign(MS.tec,t); for(let i=0;i<n;i++){ MS.ev=null; msMinute(1); if(MS.stage!=='on') break; } MS.ev=null; msRender(); },[n,t]);
const st=()=>ev(()=>{ const W=MS.wf, t={}; for(const k in W.tot||{}) t[k]=Math.round(W.tot[k]*100)/100; return JSON.stringify({min:MS.min, ar:Math.round(MS.ar*100), slick:Math.round((MS.slickUI||0)*100), lube:Math.round(MS.lubeAmt*100), fric:Math.round(MS.fric), patches:W.P.length, runs:W.R.length, runLen:W.R.map(r=>r.pts.length).join(','), tot:t, pool:Math.round(W.pool*100)/100, mc:W.mc&&W.mc.k}); });
const shot=async(name)=>{ await p.waitForTimeout(3600); await ev(()=>msRender()); await p.waitForTimeout(3600); const lit=await ev(()=>document.querySelectorAll('#msvh image').length); const e=await p.$('#msvh'); if(e) await e.screenshot({path:__OUT+'ms3_'+name+'.png'}); return lit; };
// 1. after ovulation: spit on the fingers (with drips), the lips rubbed, fingers inside, then the clitoris to orgasm
await setup('F','luteal'); await start({M:{view:true, pos:'lying'}, T:{spot:'labia', motion:'side', press:1, speed:1}, lube:'spit'});
await ev(()=>{ for(let i=0;i<3;i++){ msApply(MS,'spit',1.2); } msSlick(MS); msRender(); }); console.log('spit x4', await st(), await ev(()=>MS.log.slice(0,4).join(' | '))); console.log('lit', await shot('f1_spit'));
await mins(6,{}); await ev(()=>{ MS.ar=Math.max(MS.ar,.5); }); console.log('lips rubbed 6 min', await st()); console.log('lit', await shot('f2_rubbed'));
await mins(8,{spot:'inside', speed:2}); await ev(()=>{ MS.ar=Math.max(MS.ar,.8); }); await mins(1,{}); console.log('fingers inside 9 min', await st(), 'look', await ev(()=>JSON.stringify(msLook(MS)))); console.log('lit', await shot('f3_inside'));
await ev(()=>{ MS.tec.spot='clitH'; MS.ar=1.02; MS.ref=0; MS.view=true; msMinute(1); MS.ev=null; msRender(); }); await mins(2,{}); console.log('after orgasm', await st(), await ev(()=>MS.log.slice(0,5).join(' | '))); console.log('lit', await shot('f4_after'));
await ev(()=>{ if(MS.stage==='on') MS.stage='after'; msEnd(''); }); console.log('record', await ev(()=>JSON.stringify(playerOf().rp.sx[0].out))); await ev(()=>{ MS=null; closeModal(); });
// 2. cream by the phase of the cycle: the same fingers inside, 10 minutes
for(const ph of ['luteal','ovu','follicular']){ await setup('F',ph); await start({M:{pos:'lying'}, T:{spot:'inside', speed:2}}); await ev(()=>{ MS.ar=.75; }); await mins(10,{}); console.log('cream', ph, await ev(()=>JSON.stringify({mc:MS.wf.mc.k, cream:Math.round(((MS.wf.tot||{}).cream||0)*100)/100, own:Math.round(((MS.wf.tot||{}).own||0)*100)/100}))); await ev(()=>{ MS=null; closeModal(); }); }
// 3. standing, lubricant: runs down the thighs; a finger in the anus
await setup('F','luteal'); await start({M:{view:true, pos:'standing'}, T:{spot:'clitH', second:'anal'}, lube:'lube'}); await ev(()=>{ msApply(MS,'lube',2); msApply(MS,'lube',2); msSlick(MS); MS.ar=.7; }); await mins(5,{}); console.log('standing + lube + anal finger', await st(), 'look', await ev(()=>JSON.stringify(msLook(MS)))); console.log('lit', await shot('f5_standing'));
await ev(()=>{ MS=null; closeModal(); });
// 4. a man standing lets spit fall onto his penis, misses some, rubs
await setup('M'); await start({M:{view:true, pos:'standing'}, T:{focus:'shaft'}}); await ev(()=>{ for(let i=0;i<4;i++) msApply(MS,'spit',1.2); msSlick(MS); MS.ar=.6; MS.lastErect=1; }); await mins(4,{}); console.log('man', await st(), 'penWet', await ev(()=>Math.round(MS.penWet*100)), await ev(()=>MS.log.filter(x=>/miss|drip/.test(x)).slice(0,3).join(' | ')));
console.log('lit', await shot('m1_spit')); await ev(()=>{ MS=null; closeModal(); });
console.log('errors', JSON.stringify(errs)); await b.close(); })();
