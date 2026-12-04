// The session window: feelings, wants and thoughts. Over a session done badly (light, slow, the wrong place) the body starts to want
// something (exact or only a direction), tapping a want does it, thoughts are always on: whole sentences at rest, broken fragments near the end, and more often near the end;
// the feeling line follows the state; the window has its tabs, its log, the bar at the bottom, and an interruption's choices in the bar.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ newGame('sandbox'); const out=[]; for(const sex of ['F','M']){ const c=G.citizens.find(x=>x.alive&&!x.cp&&x.sex===sex&&x.age>=22&&x.age<40&&!excised(x)); G.mode='life'; G.player=c.cid; CSEL=c.cid; if(!c.ag) initAgent(c); c.ag.act='home'; G.msTh=true;
  MS=null; msStart(); openModal('Alone','<div id="msbox"></div>'); MS.stage='on'; const T=MS.tec; if(sex==='F'){ T.spot='labia'; T.press=0; T.speed=0; } else { T.focus='shaft'; T.grip=0; T.speed=0; } const seen=new Set(), moods=new Set(); let gave=0;
  for(let i=0;i<20;i++){ MS.ev=null; msMinute(1); if(MS.stage!=='on') break; (MS.wants||[]).forEach(w=>seen.add(w.t)); moods.add(msMood(MS)[0]); if(!gave&&MS.wants&&MS.wants.find(w=>w.k)){ msRender(); const ix=MS.wants.findIndex(w=>w.k); const bt=document.querySelector(`[data-ms="want"][data-v="${ix}"]`); if(bt){ bt.click(); gave=MS.log.some(x=>/give in/.test(x))?1:0; } } }
  MS.stage='on'; MS.ref=0; MS.or=[]; msRender(); const h=document.querySelector('#msbox').innerHTML, thIn=(h.match(/lufe th/g)||[]).length;
  const noToggle=!document.querySelector('[data-ms="thoughts"]');
  // the voice by arousal: whole sentences at rest, fragments near the end; and more often near the end
  const reg=ar=>{ MS.ev=null; MS.ar=ar; MS.or=[]; MS.sens=0; MS.fric=0; let d=0,n=0; for(let i=0;i<40;i++){ const x=msThought(MS); if(x){ n++; if(/— /.test(x+' ')) d++; } } return n?d/n:0; };
  const low=reg(.1), high=reg(.92); const freq=ar=>{ MS.ar=ar; MS.thAt=MS.min; let k=0; const m0=MS.min; for(let i=0;i<12;i++){ MS.min=m0+i+1; const a=MS.th; msThink(MS); if(MS.th!==a) k++; } return k; }; const fLow=freq(.1), fHigh=freq(.92);
  msEv("steps","Footsteps: someone is coming.",[["stop","Stop"],["cover","Cover up and wait"],["keep","Keep going, quietly"]],G.citizens[3]); msRender(); const evBar=document.querySelectorAll('.lutake [data-ms="ev"]').length;
  out.push({sex, wants:seen.size, gave, thIn, noToggle, low:Math.round(low*100)/100, high:Math.round(high*100)/100, fLow, fHigh, moods:moods.size, tabs:document.querySelectorAll('.mstb').length, bar:!!document.querySelector('.msbar'), log:!!document.querySelector('.lufeed'), evBar}); MS=null; closeModal(); } return out; });
console.log(JSON.stringify(r));
const ok=r.every(x=>x.wants>=2&&x.gave&&x.thIn>=1&&x.noToggle&&x.low<.3&&x.high>.8&&x.fHigh>x.fLow&&x.moods>=2&&x.tabs===3&&x.bar&&x.log&&x.evBar===3)&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
