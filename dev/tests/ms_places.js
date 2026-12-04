// Every location has its own places to masturbate: home (with two places of the block's own, different from block to block), the streets,
// Factory 3, the canals, the station, the Nexus, the outlands and the cells. Checks that each location offers its own set, that blocks
// differ, and that every place runs a session (with its own interruptions) without an error.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ newGame('sandbox'); const c=G.citizens.find(x=>x.alive&&!x.cp&&x.age>=22&&x.age<40&&!excised(x)); G.mode='life'; G.player=c.cid; CSEL=c.cid; if(!c.ag) initAgent(c);
  const set=(act, sec, job, det)=>{ c.ag.act=act; c.ag.sec=sec; c.job=job; c.det=det||null; return msPlaces(c); };
  const locs={home:set('home','S3','factory'), street:set('wander','S3','factory'), factory:set('work','S4','factory'), canal:set('work','S5','canal'), station:set('queue','S2','none'), nexus:set('work','S1','cmu'), outlands:set('scavenge','S6','none'), cell:set('home','S3','none',{t:G.t})};
  c.det=null; c.ag.act='home'; c.job='factory';
  const blocks={}; for(const blk of BLOCKS) blocks[blk]=msBlockSpots(blk).join('+');
  // every place: a short session with interruptions answered as they come
  const ran={}, bad=[]; const all=[...new Set(Object.values(locs).flat())];
  for(const k of all){ try { MS=null; msStart(); MS.stage='on'; MS.pl=k; MS.pos=MSPL[k].pos[0]; MS.dress=msDef(MS); msFix(MS); let ev=0; for(let i=0;i<30;i++){ if(MS.ev){ ev++; const o=MS.ev.opts[0][0]; msAnswer(o); if(MS.stage!=='on'){ MS.stage='on'; MS.caught=null; } } msMinute(1); } ran[k]=ev; msEnd('leave'); MS=null; } catch(e){ bad.push(k+': '+e.message); MS=null; } }
  return {locs, blocks, ran, bad, distinctBlocks:new Set(Object.values(blocks)).size, allHaveText:all.every(k=>MSPL[k].x)}; });
const L=r.locs, uniq=Object.entries(L).every(([k,v])=>v.length>=2), sep=['factory','canal','station','nexus','outlands','cell'].every(k=>!L[k].some(x=>L.home.includes(x)&&!['train','plaza'].includes(x)));
console.log(JSON.stringify(r.locs)); console.log('blocks',JSON.stringify(r.blocks),'distinct',r.distinctBlocks); console.log('interruptions per place',JSON.stringify(r.ran));
const ok=uniq&&sep&&r.distinctBlocks===12&&!r.bad.length&&r.allHaveText&&!errs.length;
console.log('own sets',uniq,'separate',sep,'bad',JSON.stringify(r.bad),'errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
