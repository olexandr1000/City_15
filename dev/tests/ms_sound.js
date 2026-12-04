// Sounds and who they are. Sounds: each source from the state (a lubricated fast stroke is louder than a dry slow one; keeping quiet
// swallows the voice but not the touch; a near-silent person's climax is quieter than a loud one's; the running machine covers what is
// made and stopping it uncovers it); the noise level stays in range; the window shows the Sounds card. Who they are: a person's kinks and
// nature come into their thoughts (most thoughts of someone with strong interests, once aroused) and into their wants (longings that
// cannot be done here, and things that can, such as rougher), and a conformist's and a defiant person's voices differ.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ newGame('sandbox'); const out={}; const be=c=>{ G.mode='life'; G.player=c.cid; CSEL=c.cid; if(!c.ag) initAgent(c); c.ag.act='home'; };
  const m=G.citizens.find(x=>x.alive&&!x.cp&&x.sex==='M'&&x.age>=22&&x.age<40&&!excised(x)); be(m); MS=null; msStart(); MS.stage='on'; MS.ar=.7; MS.min=6;
  const touch=()=>{ msSounds(MS); return (MS.snd.find(x=>x.k==='touch')||{}).L||0; }, voice=()=>{ msSounds(MS); return (MS.snd.find(x=>x.k==='voice')||{}).L||0; };
  MS.tec.speed=0; MS.lubeAmt=0; const dry=touch(); MS.tec.speed=2; MS.lubeAmt=.8; const wet=touch(); out.touch=[dry,wet];
  MS.m.voc=.8; MS.quiet=false; MS.ar=.7; const vL=voice(); MS.quiet=true; let vQ=0; for(let i=0;i<10;i++) vQ=Math.max(vQ,voice()); MS.quiet=false; MS.lubeAmt=.8; MS.quiet=true; const tQ=touch(); out.voice=[vL,vQ]; out.touchQuiet=tQ===wet;
  MS.quiet=false; MS.sfx={k:'come',t:MS.min}; MS.m.voc=.05; const c0=voice(); MS.m.voc=.95; const c1=voice(); out.come=[c0,c1]; MS.sfx=null;
  MS.pl='laundry'; MS.pos='machine'; MS.dress='over'; msFix(MS); MS.vOn=true; msSounds(MS); const mOn=MS.mask; MS.vOn=false; msSounds(MS); out.mask=[mOn, MS.mask]; out.noise=MS.noise;
  openModal('Alone','<div id="msbox"></div>'); msRender(); out.card=!!document.querySelector('.mssnd .mssr'); closeModal(); MS=null;
  // who they are
  const pool=G.citizens.filter(x=>x.alive&&!x.cp&&x.age>=22&&x.age<45&&!excised(x)), str=c=>Object.values(kinkOf(c).v).filter(v=>v>.3).length, k=pool.sort((a,b)=>str(b)-str(a))[0];
  be(k); MS=null; msStart(); MS.stage='on'; MS.ar=.7; MS.min=6; const ks=msKinkSay(MS,2,null,'',false,false).map(x=>x[1]); let hits=0; for(let i=0;i<60;i++){ MS.thL=[]; const t=msThought(MS)||''; if(ks.some(x=>t.includes(x.replace(/[.]$/,'')))) hits++; } out.kinkHits=hits;
  let longs=0, act=0; for(let i=0;i<40;i++){ const W=msKinkWants(MS,[]); longs+=W.filter(w=>w.x).length; act+=W.filter(w=>w.k).length; } out.kinkWants=[longs,act];
  MS.who=null; msWho(MS); MS.who.conf=.9; MS.who.v={}; const hi=new Set(); for(let i=0;i<30;i++){ msKinkSay(MS,1,null,'',false,false).forEach(x=>hi.add(x[1])); } MS.who.conf=.1; const lo=new Set(); for(let i=0;i<30;i++){ msKinkSay(MS,1,null,'',false,false).forEach(x=>lo.add(x[1])); }
  out.nature=[...hi][0]+' / '+[...lo][0]; out.natureDiff=[...hi].some(x=>/good citizen|disgusting|anyone knew/i.test(x))&&![...hi].some(x=>/Combine watch|Not theirs|ration everything/.test(x))&&[...lo].some(x=>/Combine watch|Not theirs|ration everything/.test(x)); MS=null; return out; });
console.log(JSON.stringify(r));
const ok=r.touch[1]>r.touch[0]+10&&r.voice[1]<r.voice[0]&&r.touchQuiet&&r.come[1]>r.come[0]+20&&/covers/.test(r.mask[0])&&/stopped/.test(r.mask[1])&&r.noise>=0&&r.noise<=100&&r.card&&r.kinkHits>=20&&r.kinkWants[0]>0&&r.natureDiff&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
