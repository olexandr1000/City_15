// Ways of doing it: every place's positions (the plain ones and the place's own: grinding against a pillow, an edge or a running machine,
// thighs pressed together, under the tap, feet up in a cubicle...) in every way of being dressed they allow, for a woman and a man, each
// run for a stretch without an error; then the particular effects: cloth stops lubricant and takes up what comes (semen in the underwear,
// her wetness in the gusset), clothes hide (a passer-by notices less), the water washes off, the machine stops and starts, a bare pipe
// burns, the picture keeps the lips closed under cloth, and the window offers the place's positions and the clothes.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ const out={}, bad=[]; newGame('sandbox');
  const pickP=sex=>G.citizens.find(x=>x.alive&&!x.cp&&x.sex===sex&&x.age>=22&&x.age<40&&!excised(x)&&!partnerOf(x)&&!x.det);
  const be=c=>{ G.mode='life'; G.player=c.cid; CSEL=c.cid; G.pInv={lube:2,jelly:1,toy:1}; if(!c.ag) initAgent(c); c.ag.act='home'; c.det=null; c.job='factory'; };
  const fresh=(pl,pos,dress)=>{ MS=null; msStart(); MS.pl=pl; MS.pos=pos; MS.dress=dress; msFix(MS); MS.stage='on'; MS.envQ=.8; };
  // 1. every place, position and allowed dress, both sexes: 12 minutes each, interruptions answered
  let runs=0; const cover={};
  for(const sex of ['F','M']){ const c=pickP(sex); be(c);
    for(const pl of Object.keys(MSPL)) for(const pos of MSPL[pl].pos){ if(!msPosOK(pos, sex==='F')) continue;
      MS=null; msStart(); MS.pl=pl; MS.pos=pos; const ds=msDressL(MS);
      for(const d of ds){ try { fresh(pl,pos,d); if(MS.pos!==pos||MS.dress!==d) bad.push(`${sex} ${pl}/${pos}/${d}: not kept`);
          for(let i=0;i<12;i++){ if(MS.ev){ msAnswer(MS.ev.opts[MS.ev.opts.length>2?2:0][0]); if(MS.stage!=='on'){ MS.stage='on'; MS.caught=null; MS.arrest=false; } } msMinute(1); if(MS.stage!=='on'){ MS.stage='on'; MS.ref=0; } }
          msRender(); MS.stage='after'; msEnd('leave'); runs++; cover[sex+':'+(msHF(MS)||'hand')]=(cover[sex+':'+(msHF(MS)||'hand')]||0)+1; MS=null; }
        catch(e){ bad.push(`${sex} ${pl}/${pos}/${d}: ${e.message}`); MS=null; } } } }
  out.runs=runs; out.cover=cover; out.bad=bad.slice(0,8); out.nBad=bad.length;
  // every place has a position for each sex, and each position at least one way of being dressed
  out.placesOK=Object.keys(MSPL).every(pl=>['F','M'].every(sx=>MSPL[pl].pos.some(k=>msPosOK(k, sx==='F'))));
  out.specialPerPlace=Object.keys(MSPL).filter(pl=>MSPL[pl].pos.some(k=>!['lying','side','sitting','standing'].includes(k))).length+'/'+Object.keys(MSPL).length;
  const W=pickP('F'), Mn=pickP('M');
  // 2. through the trousers: no lubricant; a man comes into his underwear
  be(Mn); fresh('alley','standing','over'); out.overLube=MSDR.over.lube; msApply(MS,'spit',.6); out.spitThroughCloth=Object.keys(MS.wf.H).length+MS.wf.P.length;
  MS.ar=1.05; MS.lastErect=1; MS.ref=0; msMinute(1); MS.stage='after'; msEnd('leave'); out.manOver={cl:Math.round(((MS.cl||{}).semen||0)*100)/100, out:MS.out.filter(x=>/underwear|trousers/.test(x))}; MS=null;
  // and out through the fly: the testes stay in, full strokes start below the root
  fresh('alley','standing','fly'); out.flyTestes=msAllow(MS,'second','testes'); MS.tec.stroke='full'; MS.tec.focus='shaft'; out.flyReach=msReach(MS); MS=null;
  // 3. a woman through her underwear: wetness soaks the gusset; the lips stay closed in the picture; only the clitoris through the hood or the lips
  be(W); fresh('bed','lying','under'); MS.ar=.8; for(let i=0;i<10;i++){ MS.ev=null; msMinute(1); if(MS.stage!=='on'){ MS.stage='on'; } } out.womanUnder={cl:Math.round(Object.values(MS.cl||{}).reduce((a,b)=>a+b,0)*100)/100, look:msLook(MS).open, inside:msAllow(MS,'spot','inside'), clitH:msAllow(MS,'spot','clitH')}; MS=null;
  // 4. clothes hide: how easily someone passing notices, bare against trousers, in the same place
  fresh('alley','standing','bare'); const v0=msVis(MS); MS.dress='over'; const v1=msVis(MS); out.vis=[Math.round(v0*100)/100, Math.round(v1*100)/100]; MS=null;
  // 5. the tap washes lubricant off
  fresh('wash','lying','bare'); MS.lube='lube'; msApply(MS,'lube',2); msSlick(MS); const l0=(MS.wf.tot||{}).lube||0; MS.pos='tap'; msFix(MS); for(let i=0;i<5;i++){ MS.ev=null; msMinute(1); MS.stage='on'; } out.tap={lube0:Math.round(l0*100)/100, lube5:Math.round(((MS.wf.tot||{}).lube||0)*100)/100, water:Math.round(((MS.wf.tot||{}).water||0)*100)/100, look:msLook(MS).open}; MS=null;
  // 6. the machine on its spin: stops and starts on its own, and its shaking adds to what she feels
  be(W); fresh('laundry','machine','over'); let ons=0, offs=0, was=null; for(let i=0;i<60;i++){ MS.ev=null; msMinute(1); MS.stage='on'; MS.ar=.3; if(was!==null&&MS.vOn!==was){ if(MS.vOn) ons++; else offs++; } was=MS.vOn; }
  MS.vOn=true; const a1=msHFst(MS,.6,1,.3).st; MS.vOn=false; const a0=msHFst(MS,.6,1,.3).st; out.machine={ons, offs, stOn:Math.round(a1*1000)/1000, stOff:Math.round(a0*1000)/1000}; MS=null;
  // 7. a bare pipe burns bare skin (forced here), never through trousers
  fresh('boiler','pipes','bare'); MSPO.pipes.burn=5; MS.ev=null; msMinute(1); out.burn=(MS.hurt||[]).includes('burn'); MS=null; fresh('boiler','pipes','over'); MS.ev=null; msMinute(1); out.burnDressed=(MS.hurt||[]).includes('burn'); MSPO.pipes.burn=.012; MS=null;
  // 8. thigh pressing: hands free, works best for the one whose way it is
  fresh('train','crossed','over'); delete MS.m.xp['hf:squeeze']; MS.m.way='hand'; MS.m.sq=.1; const q0=msHFst(MS,.6,1,.3).st; MS.m.way='squeeze'; MS.m.sq=.9; const q1=msHFst(MS,.6,1,.3).st; out.squeeze=[Math.round(q0*1000)/1000, Math.round(q1*1000)/1000]; MS=null;
  // 9. the window: the place's positions and the clothes, at setup and mid-way
  fresh('stall','feetup','inside'); MS.stage='setup'; openModal('Alone','<div id="msbox"></div>'); msRender(); const h=document.querySelector('#msbox').innerHTML; out.ui={feet:/Feet up on the seat/.test(h), clothes:/Through your trousers/.test(h)}; MS.stage='on'; MS.tab='pos'; msRender(); out.ui.shift=/data-ms="mv"/.test(document.querySelector('#msbox').innerHTML); MS=null; closeModal();
  return out; });
console.log(JSON.stringify(r,null,0));
const ok=r.nBad===0&&r.placesOK&&r.overLube===0&&r.spitThroughCloth===0&&r.manOver.cl>.2&&r.manOver.out.length>0&&!r.flyTestes&&r.flyReach[0]>=.28&&r.womanUnder.cl>0&&r.womanUnder.look===0&&!r.womanUnder.inside&&r.womanUnder.clitH
  &&r.vis[1]<r.vis[0]&&r.tap.lube5<r.tap.lube0*.3&&r.tap.look>0&&r.machine.ons+r.machine.offs>=2&&r.machine.stOn>r.machine.stOff&&r.burn&&!r.burnDressed&&r.squeeze[1]>r.squeeze[0]*1.5&&r.ui.feet&&r.ui.clothes&&r.ui.shift&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
