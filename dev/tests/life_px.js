// life mode intimacy: masturbation (the solo session itself is tested in life_ms.js), a partner encounter (asked, condom, acts chosen minute by minute), a client from the street
// (offer, agreement, payment), and a man finishing inside without a condom (conception path); records in both files, viewer opens
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const setup=async sex=>p.evaluate(sex=>{ newGame('sandbox'); const c=G.citizens.find(x=>x.alive&&!x.cp&&x.sex===sex&&x.age>=20&&x.age<45&&!excised(x)&&partnerOf(x)&&!isF(partnerOf(x))!==(sex==='M')); G.mode='life'; G.player=c.cid; G.pAct='home'; G.pAl={}; G.pInv={condom:1}; G.pT0=G.t; G.pW0=c.w; CSEL=c.cid; location.hash='#you'; enter(); setSpeed(0); const o=partnerOf(c); if(!c.ag) initAgent(c); if(!o.ag) initAgent(o); c.ag.act='home'; o.ag.act='home'; o.block=c.block; return {cid:c.cid, sex:c.sex, partner:o.cid, psex:o.sex}; }, sex);
const run=async(plan)=>{ for(const [act, n] of plan){ if(act) await p.evaluate(a=>{ const b=document.querySelector(`[data-px="act"][data-v="${a}"]`); if(b) b.click(); }, act); for(let i=0;i<n;i++){ const ended=await p.evaluate(()=>!PX||PX.ended); if(ended) return; await p.evaluate(()=>document.querySelector('[data-px="go"][data-v="1"]').click()); } } };
// 1. alone
let s=await setup('F'); await p.waitForTimeout(600); await p.click('[data-pxa="solo"]'); await p.waitForTimeout(200);
if(await p.evaluate(()=>!MS)) await p.evaluate(()=>msStart()); await p.evaluate(()=>document.querySelector('[data-ms="begin"]').click()); for(let i=0;i<25;i++){ if(await p.evaluate(()=>MS.stage!=='on')) break; await p.evaluate(()=>document.querySelector('[data-ms="go"]').click()); }
if(await p.evaluate(()=>MS.stage==='on')) await p.evaluate(()=>document.querySelector('[data-ms="stop"]').click()); await p.evaluate(()=>document.querySelector('[data-ms="end"]').click());
console.log('solo', await p.evaluate(()=>{ const r=playerOf().rp.sx[0]; return JSON.stringify({kind:r.kind, dur:r.dur, out:r.out, sim:!!r.sim}); })); await p.evaluate(()=>document.querySelector('[data-ms="close"]').click());
// 2. her partner: ask (retry until yes), touch, then vaginal with a condom
let yes=false; for(let i=0;i<30 && !yes;i++){ await p.evaluate(()=>pxAsk()); yes=await p.evaluate(()=>!!PX); }
console.log('partner said yes', yes);
if(yes){ await p.evaluate(()=>document.querySelector('[data-px="pace"][data-v="gentle"]').click()); await run([['hands',6],['vag',2]]); await p.evaluate(()=>{ const b=document.querySelector('[data-px="condom"]'); if(b) b.click(); }); await run([['vag',30]]);
  await p.screenshot({path:__OUT+'px_session.png', fullPage:true});
  if(await p.evaluate(()=>PX&&!PX.ended)) await p.evaluate(()=>document.querySelector('[data-px="stop"]').click());
  console.log('partner', await p.evaluate(sid=>{ const c=playerOf(), o=byCid(sid), r=c.rp.sx[0], ro=o.rp.sx[0]; return JSON.stringify({kind:r.kind, dur:r.dur, prot:r.prot, acts:r.acts, out:r.out, theirs:ro && ro.id===r.id, theirOut:ro && ro.out, cond:G.pInv.condom, log:PX.log.slice(0,6)}); }, s.partner));
  await p.evaluate(()=>document.querySelector('[data-px="close"]').click()); }
// 3. a client
await p.evaluate(()=>{ G.pAct='street'; const c=playerOf(); c.ag.act='street'; }); let off=false;
for(let i=0;i<60 && !off;i++){ await p.evaluate(()=>pxClientHour(playerOf(), 21)); off=await p.evaluate(()=>!!PX_OFFER); }
console.log('client offer', await p.evaluate(()=>PX_OFFER && JSON.stringify({want:PX_OFFER.want, price:PX_OFFER.price, condomOK:PX_OFFER.condomOK, age:byCid(PX_OFFER.cid).age, adult:byCid(PX_OFFER.cid).age>=18})));
if(off){ const tok0=await p.evaluate(()=>playerOf().ag.tok||0); await p.screenshot({path:__OUT+'px_offer.png'}); await p.click('[data-pxo="yes"]'); await p.waitForTimeout(200);
  const want=await p.evaluate(()=>PX.agreed.filter(a=>a!=='hands')); await run([[want[0], 15], [want[want.length-1], 25]]);
  if(await p.evaluate(()=>PX&&!PX.ended)) await p.evaluate(()=>document.querySelector('[data-px="stop"]').click());
  console.log('client', await p.evaluate(t0=>{ const c=playerOf(), r=c.rp.sx[0]; return JSON.stringify({kind:r.kind, dur:r.dur, out:r.out, tokens:(c.ag.tok||0)-t0, sw:c.sw, paid:PX.paid}); }, tok0)); await p.evaluate(()=>document.querySelector('[data-px="close"]').click()); }
// the record viewer opens on these records
console.log('viewer', await p.evaluate(()=>{ const c=playerOf(); openSxRecord(c.cid, c.rp.sx[0].id); const ok=!!document.querySelector('#mbody').innerText.length; closeModal(); return ok; }));
// 4. a man finishing inside, no condom
s=await setup('M'); await p.evaluate(()=>{ G.pInv.condom=0; }); yes=false; for(let i=0;i<30 && !yes;i++){ await p.evaluate(()=>pxAsk()); yes=await p.evaluate(()=>!!PX); }
if(yes){ await p.evaluate(()=>document.querySelector('[data-px="finish"][data-v="in"]').click()); await p.evaluate(()=>document.querySelector('[data-px="pace"][data-v="gentle"]').click()); await run([['hands',10],['oralG',6]]);
  for(let i=0;i<45;i++){ const ended=await p.evaluate(()=>!PX||PX.ended); if(ended) break; await p.evaluate(i=>{ if(i===0){ const b=document.querySelector('[data-px="act"][data-v="vag"]'); if(b) b.click(); } if(i%3===0){ const s=document.querySelector('[data-px="spit"]'); if(s) s.click(); } document.querySelector('[data-px="go"][data-v="1"]').click(); }, i); } if(await p.evaluate(()=>PX&&!PX.ended)) await p.evaluate(()=>document.querySelector('[data-px="stop"]').click());
  console.log('man inside', await p.evaluate(sid=>{ const o=byCid(sid), c=playerOf(); return JSON.stringify({ej:PX.S[c.cid].ej, spm:(o.rp.spm||[]).filter(x=>x.m===c.cid).length, out:c.rp.sx[0].out, min:PX.min, ar:Math.round(PX.S[c.cid].ar*100), ef:(andOf(c)||{}).ef, des:Math.round(desire(c)*100), log:PX.log.slice(0,8)}); }, s.partner)); }
console.log('errors', JSON.stringify(errs)); await b.close(); })();
