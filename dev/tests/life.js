// life mode: the menu, character creation in all three starts (with sandbox controls taking effect), beginning a life (in your flat, then You), and
// a week lived two ways: diligent (works, queues at every ration, sleeps at night) and careless (stays at home)
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.screenshot({path:__OUT+'life_menu.png', fullPage:true});
// hardcore
await p.click('[data-life="hardcore"]'); await p.waitForTimeout(2500);
const hc=await p.evaluate(()=>({create:!document.getElementById('create').hidden, svg:!!document.querySelector('#crsvg svg'), sum:document.getElementById('crsum').innerText.slice(0,160).replace(/\s+/g,' '), age:LC.c.age, saved:!!localStorage.getItem(KEY)}));
console.log('hardcore', JSON.stringify(hc)); await p.screenshot({path:__OUT+'life_create_hardcore.png', fullPage:true});
await p.click('#crroll'); await p.waitForTimeout(800); console.log('reroll', await p.evaluate(()=>LC.c.name+' '+LC.c.age));
await p.click('[data-crv="1"]'); await p.waitForTimeout(1500);
await p.click('#crback'); await p.waitForTimeout(400);
// normal
await p.click('[data-life="normal"]'); await p.waitForTimeout(1500);
await p.selectOption('[data-lc="sex"]','M'); await p.selectOption('[data-lc="eth"]','african'); await p.waitForTimeout(1200);
console.log('normal', await p.evaluate(()=>JSON.stringify({sex:LC.c.sex, skin:lookOf(LC.c).skin, curl:Math.round(hairGenes(LC.c).curl*100)/100, age:LC.c.age})));
await p.click('#crback'); await p.waitForTimeout(400);
// sandbox
await p.click('[data-life="sandbox"]'); await p.waitForTimeout(1500);
await p.selectOption('[data-lc="sex"]','F'); await p.waitForTimeout(800);
const setR=async(k,v)=>{ await p.evaluate(([k,v])=>{ const e=document.querySelector(`[data-lc="${k}"]`); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); },[k,v]); await p.waitForTimeout(300); };
await setR('age',70); await setR('h',172); await setR('bmi',26); await setR('bs',.9); await setR('hs',.95); await setR('hd',1.4);
await p.selectOption('[data-lc="majSh"]','long'); await p.selectOption('[data-lc="groom"]','strip'); await p.selectOption('[data-lc="hairC"]','red'); await p.selectOption('[data-lc="curl"]','0.95'); await p.waitForTimeout(1500);
console.log('sandbox F', await p.evaluate(()=>{ const c=LC.c, G2=genGenes(c); return JSON.stringify({age:c.age, h:c.h, bmi:Math.round(bmi(c)*10)/10, bs:bodyGenes(c).bs, hs:G2.hs, hd:G2.hd, majSh:vulvaGenes(c).majSh, hair:lookOf(c).hair, curl:Math.round(hairGenes(c).curl*100)/100, sty:ghHair(c).sty, ideal:groomPref(c).ideal}); }));
await p.click('[data-crv="1"]'); await p.waitForTimeout(2500); await p.screenshot({path:__OUT+'life_create_sandboxF.png', fullPage:true});
await setR('age',90); console.log('age capped at', await p.evaluate(()=>LC.c.age));
await p.selectOption('[data-lc="sex"]','M'); await p.waitForTimeout(800); await setR('len',1.4); await setR('grow',2.2); await p.selectOption('[data-lc="circ"]','1'); await p.waitForTimeout(800);
console.log('sandbox M', await p.evaluate(()=>{ const c=LC.c, G2=genGenes(c), A=andPenisGeo(c,0,0), B=andPenisGeo(c,1,0); return JSON.stringify({len:G2.len, circ:G2.circ, fsk:maleGenes(c).fsk, grow:maleGenes2(c).grow, softCm:Math.round((A.Lf??A.L)*10)/10, erectCm:Math.round((B.Le??B.L)*10)/10, label:document.querySelector('[data-lcv="len"]').textContent}); }));
// begin
await p.click('#crgo'); await p.waitForTimeout(2500);
// a life begins in your flat: the place screen, four entries in the navigation; then You (the figure and the file)
const yo=await p.evaluate(()=>({mode:G.mode, view:VIEW, hash:location.hash, loc:G.pLoc, here:!!document.querySelector('#lhere .lustrip'), acts:document.querySelectorAll('[data-ldo]').length, nav:[...document.querySelectorAll('#nav a')].map(a=>a.textContent).join('|'), saved:JSON.parse(localStorage.getItem(KEY)||'{}').mode}));
console.log('here view', JSON.stringify(yo)); await p.screenshot({path:__OUT+'life_here.png', fullPage:true});
await p.click('#nav a[href="#you"]'); await p.waitForTimeout(1200);
console.log('you view', JSON.stringify(await p.evaluate(()=>({view:VIEW, fig:!!document.querySelector('#youfig svg'), dossier:!!document.querySelector('#dossier .tabs')})))); await p.screenshot({path:__OUT+'life_you.png', fullPage:true});
await p.evaluate(()=>{ const c=playerOf(), k=Object.keys(LPL).find(x=>LPL[x].job&&LPL[x].job===c.job); if(k) lpGo(k); }); await p.waitForTimeout(400);
if(await p.$('[data-ldo="work"]')) await p.click('[data-ldo="work"]'); await p.waitForTimeout(300); console.log('pAct', await p.evaluate(()=>[G.pAct, G.pLoc]));
// a week two ways, headless
const run=await p.evaluate(()=>{ const out={};
  for(const style of ['diligent','careless']){ newGame('sandbox'); const c=G.citizens.find(x=>x.alive&&!x.cp&&x.age>=20&&x.age<45&&x.job==='factory'); G.mode='life'; G.player=c.cid; G.pAct='home'; G.pT0=G.t; G.pW0=c.w; G.speed=1;
    const w0=c.w; let alerts=0; const t0=toast; window.toast=()=>{alerts++;};
    for(let i=0;i<1440*7 && !G.over;i++){ const h=Math.floor(((G.t+1)%1440)/60);
      if(style==='diligent') G.pAct = G.policy.times.includes(h) ? 'queue' : (h>=8&&h<18) ? 'work' : (h>=22||h<6) ? 'sleep' : 'home'; else G.pAct='home';
      step(); }
    window.toast=t0; out[style]={days:7, alive:c.alive, dW:Math.round((c.w-w0)*100)/100, hunger:Math.round(c.emo.hunger), fatigue:Math.round(c.emo.fatigue), i3:Math.round(c.i3), tok:c.ag.tok, led:G.pHist.slice(-3), burnDay:Math.round(c._burnDay||0), tdee:Math.round(tdee(c)), alerts, over:!!G.over}; }
  return out; });
console.log(JSON.stringify(run));
console.log('errors', JSON.stringify(errs)); await b.close(); })();
