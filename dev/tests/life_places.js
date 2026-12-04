// Life mode lived through places: a day walked from place to place (wait for the shift on the factory floor and work it, the ration
// queue at the terminal, the evening market, home to wash), walking time from distance and pace, the masturbation spots following the
// place, detention putting you in the cell and release sending you home, a scripted choice taking you where it is done, the map,
// City and People screens, the top bar; and the dispatcher's game left exactly as it was (its navigation, colours and header).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
// the dispatcher first: unchanged
const disp=await p.evaluate(()=>({nav:[...document.querySelectorAll('#nav a')].map(a=>a.textContent.replace(/\d+$/,'')).join('|'), life:document.body.classList.contains('life'), accent:getComputedStyle(document.body).getPropertyValue('--accent').trim(), brand:getComputedStyle(document.querySelector('.brand')).display, lbrand:getComputedStyle(document.querySelector('.lbrand')).display, needs:getComputedStyle(document.querySelector('#lneeds')).display, ticker:getComputedStyle(document.querySelector('.ticker')).display}));
const r=await p.evaluate(()=>{ const out={}; newGame('sandbox'); const c=G.citizens.find(x=>x.alive&&!x.cp&&x.sex==='F'&&x.age>=22&&x.age<45&&x.job==='factory'&&!x.sick); G.mode='life'; G.player=c.cid; G.pAct=null; G.pAl={}; G.pT0=G.t; CSEL=c.cid; location.hash='#here'; enter(); window.toast=()=>{};
  const until=t=>{ while(G.t<t && !G.over) step(); };
  out.nav=[...document.querySelectorAll('#nav a')].map(a=>a.textContent).join('|'); out.needs=document.querySelectorAll('#lneeds .lneed').length; out.accent=getComputedStyle(document.body).getPropertyValue('--accent').trim();
  const day0=Math.floor(G.t/1440)*1440; until(day0+7*60+20);
  out.start=G.pLoc; const t0=G.t, w=lpWalk(c,'flat','floor'); lpGo('floor'); out.walk=[w, G.t-t0, G.pLoc, c.ag.sec];
  // a tired, hurting body walks slower
  const E=c.emo, f0=E.fatigue, p0=E.pain, wN=lpWalk(c,'floor','terminal'); E.fatigue=90; E.pain=60; out.slower=[wN, lpWalk(c,'floor','terminal')]; E.fatigue=f0; E.pain=p0;
  lpDo('work'); out.wait=[G.pAct, c.ag.act]; const wh0=c.ag.wh; until(day0+17*60+30); out.worked=c.ag.wh-wh0;
  lpGo('terminal'); lpDo('queue'); invOf(c).eat=true; const ate0=c.ate||0; until(day0+18*60+50); out.ration=Math.round((c.ate||0)-ate0);
  lpGo('market'); out.market=lifeCan(c,'trade',msHour())===''||/token/.test(lifeCan(c,'trade',msHour()));
  lpGo('flat'); const hy0=c.hyg; lpDo('wash'); out.washed=c.hyg>hy0;
  out.msHome=msPlaces(c).includes('bed'); lpGo('streets'); out.msStreet=msPlaces(c).join(','); lpGo('floor'); out.msFactory=msLoc(c);
  // detained: the cell; let go: home
  detain(c,'test'); step(); out.cell=[lpHere(c), msLoc(c)]; release(c); out.home=lpHere(c);
  // a choice set by a script: the hour takes you where it is done
  G.pAct='queue'; until(G.t+70); out.scripted=[G.pLoc, c.ag.act];
  // the screens
  lpMap(); out.map=[document.querySelectorAll('#mbody .luplace').length, document.querySelectorAll('#mbody .lmdot').length]; closeModal();
  location.hash='#town'; route(); out.town=!!document.querySelector('#ltown .lkv'); location.hash='#people'; route(); out.people=!!document.querySelector('#lpeople .lplist'); location.hash='#here'; route(); out.here=document.querySelectorAll('#lhere [data-ldo]').length;
  return out; });
console.log('dispatcher', JSON.stringify(disp)); console.log(JSON.stringify(r));
const ok=disp.nav.startsWith('Command|City status|Rations')&&!disp.life&&disp.accent==='#63c7e8'&&disp.brand!=='none'&&disp.lbrand==='none'&&disp.needs==='none'&&disp.ticker!=='none'
  &&r.nav.split('|').length===5&&/City\|You\|Inventory\|People$/.test(r.nav)&&r.needs>=4&&r.accent==='#e8a65a'&&r.start==='flat'&&r.walk[0]>=8&&r.walk[1]===r.walk[0]&&r.walk[2]==='floor'&&r.walk[3]==='S4'&&r.slower[1]>r.slower[0]
  &&r.wait[0]==='work'&&r.worked>=9&&r.ration>300&&r.market&&r.washed&&r.msHome&&/alley/.test(r.msStreet)&&!/bed/.test(r.msStreet)&&r.msFactory==='factory'&&r.cell[0]==='cell'&&r.cell[1]==='cell'&&r.home==='flat'
  &&r.scripted[0]==='terminal'&&r.scripted[1]==='queue'&&r.map[0]>=10&&r.map[1]>=10&&r.town&&r.people&&r.here>=1&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
