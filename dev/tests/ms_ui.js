// The session window: feelings, wants and thoughts. Over a session done badly (light, slow, the wrong place) the body starts to want
// something (exact or only a direction), tapping a want does it, thoughts come every few minutes and the Thoughts switch hides them,
// the feeling line follows the state; the window has its tabs, its log, the bar at the bottom, and an interruption's choices in the bar.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ newGame('sandbox'); const out=[]; for(const sex of ['F','M']){ const c=G.citizens.find(x=>x.alive&&!x.cp&&x.sex===sex&&x.age>=22&&x.age<40&&!excised(x)); G.mode='life'; G.player=c.cid; CSEL=c.cid; if(!c.ag) initAgent(c); c.ag.act='home'; G.msTh=true;
  MS=null; msStart(); openModal('Alone','<div id="msbox"></div>'); MS.stage='on'; const T=MS.tec; if(sex==='F'){ T.spot='labia'; T.press=0; T.speed=0; } else { T.focus='shaft'; T.grip=0; T.speed=0; } const seen=new Set(), moods=new Set(); let gave=0;
  for(let i=0;i<20;i++){ MS.ev=null; msMinute(1); if(MS.stage!=='on') break; (MS.wants||[]).forEach(w=>seen.add(w.t)); moods.add(msMood(MS)[0]); if(!gave&&MS.wants&&MS.wants.find(w=>w.k)){ msRender(); const ix=MS.wants.findIndex(w=>w.k); const bt=document.querySelector(`[data-ms="want"][data-v="${ix}"]`); if(bt){ bt.click(); gave=MS.log.some(x=>/give in/.test(x))?1:0; } } }
  msRender(); const h=document.querySelector('#msbox').innerHTML, thIn=(h.match(/class="th"/g)||[]).length;
  document.querySelector('[data-ms="thoughts"]').click(); const h2=document.querySelector('#msbox').innerHTML, thOff=(h2.match(/class="th"/g)||[]).length; G.msTh=true;
  msEv("steps","Footsteps: someone is coming.",[["stop","Stop"],["cover","Cover up and wait"],["keep","Keep going, quietly"]],G.citizens[3]); msRender(); const evBar=document.querySelectorAll('.msbar [data-ms="ev"]').length;
  out.push({sex, wants:seen.size, gave, thIn, thOff, moods:moods.size, tabs:document.querySelectorAll('.mstb').length, bar:!!document.querySelector('.msbar'), log:!!document.querySelector('.mslog'), evBar}); MS=null; closeModal(); } return out; });
console.log(JSON.stringify(r));
const ok=r.every(x=>x.wants>=2&&x.gave&&x.thIn>=1&&x.thOff===0&&x.moods>=2&&x.tabs===3&&x.bar&&x.log&&x.evBar===3)&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
