// life mode masturbation: setup (place, position, lubrication, washing), a woman finding her own map (a poor technique then her own),
// edging and more than one orgasm, refusal under 18, the live lit view at each stage; a man to ejaculation (volume from his stores, clean-up, refractory),
// the "keep going" timer (a minute every 4 s), real time with the lit view kept, an object used anally, being walked in on by a partner, a cell with a guard; records and the viewer
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const setup=async (sex,withP)=>p.evaluate(([sex,withP])=>{ newGame('sandbox'); const c=G.citizens.find(x=>x.alive&&!x.cp&&x.sex===sex&&x.age>=20&&x.age<40&&!excised(x)&&(withP?!!partnerOf(x):!partnerOf(x))&&!(x.chronic&&x.chronic.cad)); G.mode='life'; G.player=c.cid; G.pAct='home'; G.pAl={}; G.pInv={condom:1,lube:2}; G.pT0=G.t; G.pW0=c.w; CSEL=c.cid; location.hash='#you'; enter(); setSpeed(0); if(!c.ag) initAgent(c); c.ag.act='home'; c.emo.despair=20; c.fear=5; const o=partnerOf(c); if(o){ if(!o.ag) initAgent(o); o.ag.act='home'; o.block=c.block; } refresh(true); return {cid:c.cid, partner:o&&o.cid}; },[sex,withP]);
const click=(sel)=>p.evaluate(s=>{ const b=document.querySelector(s); if(!b) return false; b.click(); return true; },sel);
const mins=async n=>{ for(let i=0;i<n;i++){ if(await p.evaluate(()=>!MS||MS.stage!=='on')) return; await click('[data-ms="go"]'); } };
const st=()=>p.evaluate(()=>MS&&{stage:MS.stage, min:MS.min, ar:Math.round(MS.ar*100), sens:Math.round(MS.sens), fric:Math.round(MS.fric), foc:Math.round(MS.foc*100), or:MS.or.length, edges:MS.edges, ej:MS.ej, caught:MS.caught, log:MS.log.slice(0,4)});
// 1. a woman: a poor technique first, then her own map
let s=await setup('F',false); await p.waitForTimeout(500); await click('[data-pxa="solo"]'); await p.waitForTimeout(100);
console.log('setup html ok', await p.evaluate(()=>!!document.querySelector('[data-ms="begin"]') && !!document.querySelector('[data-ms="set"][data-k="lube"][data-v="lube"]')));
await click('[data-ms="wash"]'); await click('[data-ms="set"][data-k="lube"][data-v="spit"]'); await click('[data-ms="begin"]');
const map=await p.evaluate(()=>JSON.stringify(MS.m));
const bad=await p.evaluate(()=>{ const m=MS.m, sp=["clitH","clitD","labia","inside","wall"].find(x=>x!==m.spot&&x!=="clitD"), mo=["circle","side","tap"].find(x=>x!==m.motion); MS.tec.spot=sp; MS.tec.motion=mo; MS.tec.press=m.press===0?2:0; MS.tec.speed=m.speed===0?2:0; return [sp,mo]; });
await mins(8); const badS=await st();
await p.evaluate(()=>{ const m=MS.m; Object.assign(MS.tec,{spot:m.spot, motion:m.motion, press:m.press, speed:m.speed, second:m.second}); });
await click('[data-ms="view"]'); await p.waitForTimeout(400);
let edged=0, first=null; for(let i=0;i<70;i++){ const x=await st(); if(!x||x.stage!=='on') break; if(x.or&&first===null) first=x.min; if(x.ar>85 && x.edges<2 && !x.or && !(await p.evaluate(()=>MS.edgeOn))){ await click('[data-ms="edge"]'); } if(x.or>=2) break; await click('[data-ms="go"]'); if(i===12){ await p.waitForTimeout(1200); await (await p.$('.sheet')).screenshot({path:__OUT+'ms_her.png'}); } }
const goodS=await st(); console.log('first orgasm at min', first, 'intensities', await p.evaluate(()=>JSON.stringify(MS.or))); console.log('her map', map, 'bad technique', JSON.stringify(bad), JSON.stringify(badS));
console.log('her own map', JSON.stringify(goodS), 'view', await p.evaluate(()=>{ const v=document.querySelector('#msbox .rpview svg'); return v ? v.outerHTML.length : 0; }), 'learned', await p.evaluate(()=>Object.entries(MS.m.xp).filter(([k,v])=>v>.5).map(([k])=>k).join(',')));
if(await p.evaluate(()=>MS.stage==='on')) await click('[data-ms="stop"]'); await click('[data-ms="end"]');
console.log('her record', await p.evaluate(()=>{ const r=playerOf().rp.sx[0]; return JSON.stringify({kind:r.kind, dur:r.dur, why:r.why, where:r.where, out:r.out, or2:r.sim.or2}); }));
await click('[data-ms="close"]');
console.log('viewer', await p.evaluate(()=>{ const c=playerOf(); openSxRecord(c.cid, c.rp.sx[0].id); const t=document.querySelector('#mbody').innerText; closeModal(); return t.length>0 && !/NaN|undefined/.test(t); }));
// 2. a man: lubricant, his own map, keep going to ejaculation, clean-up, refractory
s=await setup('M',false); await p.waitForTimeout(600); await click('[data-pxa="solo"]'); if(await p.evaluate(()=>!MS)) await p.evaluate(()=>msStart()); await click('[data-ms="set"][data-k="lube"][data-v="lube"]'); await click('[data-ms="begin"]');
await p.evaluate(()=>{ const m=MS.m; Object.assign(MS.tec,{focus:m.focus, grip:m.grip, stroke:m.stroke, speed:m.speed}); MS.view=true; });
const t0=Date.now(); await click('[data-ms="keep"][data-v="1"]'); for(let i=0;i<90;i++){ await p.waitForTimeout(1000); const x=await st(); if(!x||x.stage!=='on') break; if(i===6) await (await p.$('.sheet')).screenshot({path:__OUT+'ms_him.png'}); }
const hs=await st(); console.log('him', JSON.stringify(hs), 'secs', Math.round((Date.now()-t0)/1000), 'lube left', await p.evaluate(()=>G.pInv.lube), 'ef', await p.evaluate(()=>(andOf(playerOf())||{}).ef));
console.log('clean-up buttons', await p.evaluate(()=>[...document.querySelectorAll('[data-ms="end"]')].map(b=>b.dataset.v).join(',')));
await click('[data-ms="end"][data-v="leave"]');
console.log('his record', await p.evaluate(()=>{ const c=playerOf(), r=c.rp.sx[0]; return JSON.stringify({dur:r.dur, out:r.out, ej:r.sim.ej, lastEj:(andOf(c).lastEj===G.t||G.t-andOf(c).lastEj<120)}); })); await click('[data-ms="close"]');
// 2b. the lit view stays lit while the clock runs: real time (a game minute per real minute) and "1 minute" pressed quickly
s=await setup('F',false); await p.waitForTimeout(500); await p.evaluate(()=>msStart()); await click('[data-ms="begin"]'); await click('[data-ms="view"]'); await click('[data-ms="keep"][data-v="2"]');
for(let i=0;i<5;i++){ await click('[data-ms="go"]'); await p.waitForTimeout(250); } await p.waitForTimeout(7000);
console.log('real time', await p.evaluate(()=>{ const h=document.querySelector('#msvh'); const blob=h?[...h.querySelectorAll('image')].filter(i=>(i.getAttribute('href')||'').startsWith('blob:')).length:0; return JSON.stringify({min:MS.min, keep:MS.keep, lit:blob, pinned:getComputedStyle(document.querySelector('#msbox .luhero')).position}); }));
await click('[data-ms="keep"][data-v="2"]'); await click('[data-ms="stop"]'); await click('[data-ms="end"]'); await click('[data-ms="close"]');
// 3. a man with a sanded handle anally, dry: chafing and the object's risks
s=await setup('M',false); await p.waitForTimeout(600); await p.evaluate(()=>msStart()); await click('[data-ms="begin"]');
await p.evaluate(()=>{ MS.tec.obj=SXOBJ.find(o=>/handle/.test(o.n)); MS.tec.site='anal'; MS.tec.speed=2; MS.tec.grip=2; });
await mins(20); const ob=await st(); if(await p.evaluate(()=>MS.stage==='on')) await click('[data-ms="stop"]'); const ev=await p.evaluate(()=>[...document.querySelectorAll('[data-ms="end"]')].length); await click('[data-ms="end"]');
console.log('object', JSON.stringify(ob), 'out', await p.evaluate(()=>JSON.stringify(playerOf().rp.sx[0].out)), 'inj', await p.evaluate(()=>JSON.stringify(playerOf().rp.sx[0].sim.inj.map(i=>i.t)))); await click('[data-ms="close"]');
// 4. walked in on: a partner at home, many sessions until it happens
s=await setup('F',true); let caught=null, n=0; for(n=0;n<25 && !caught;n++){ await p.evaluate(()=>{ const c=playerOf(), o=partnerOf(c); c.ag.act='home'; o.ag.act='home'; o.block=c.block; }); await p.evaluate(()=>msStart()); await click('[data-ms="begin"]'); await mins(25); caught=await p.evaluate(()=>MS&&MS.caught); if(await p.evaluate(()=>MS&&MS.stage==='on')) await click('[data-ms="stop"]'); await click('[data-ms="end"]'); await click('[data-ms="close"]'); }
console.log('walked in', caught, 'after sessions', n, await p.evaluate(()=>JSON.stringify(playerOf().rp.sx[0].out)));
// 5. in a cell
await p.evaluate(()=>{ const c=playerOf(); c.det={t:G.t, why:'test'}; }); await p.waitForTimeout(200);
console.log('cell button', await p.evaluate(()=>{ refresh(true); const b=document.querySelector('[data-pxa="solo"]'); return b && !b.dataset.off && b.innerText.replace(/\s+/g,' '); }));
let g=null; for(let k=0;k<8 && !g;k++){ await p.evaluate(()=>msStart()); await click('[data-ms="begin"]'); await mins(20); g=await p.evaluate(()=>MS&&MS.caught); if(await p.evaluate(()=>MS&&MS.stage==='on')) await click('[data-ms="stop"]'); await click('[data-ms="end"]'); await click('[data-ms="close"]'); }
console.log('cell', g, await p.evaluate(()=>JSON.stringify(playerOf().rp.sx[0].out)));
// closing the window mid-way writes the record
await p.evaluate(()=>{ delete playerOf().det; }); await p.evaluate(()=>msStart()); await click('[data-ms="begin"]'); await mins(3); await p.evaluate(()=>closeModal()); console.log('closed mid-way', await p.evaluate(()=>JSON.stringify({ms:MS, dur:playerOf().rp.sx[0].dur, modal:document.querySelector('#modal').hidden})));
// never under 18 (life mode starts at 18, but the session checks for itself)
console.log('minor', await p.evaluate(()=>{ MS=null; const c=playerOf(), a0=c.age; c.age=17; msStart(); const r=!MS && !document.querySelector('#msbox'); c.age=a0; MS=null; return 'age 17 refused '+r; }));
console.log('errors', JSON.stringify(errs)); await b.close(); })();
