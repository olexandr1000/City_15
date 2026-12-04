// Encounters on the shared window and mind: a partner encounter shows both people's genitals (adults only), only the player's thoughts
// (the partner's are kept), speech from both with its volume, the partner's requests and questions (answering works; doing as asked
// raises their comfort), things the player can say and the partner's replies by personality, the player's wants, and the sounds of
// both people and of the act. A paid encounter runs on the same window. Nothing fails.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ newGame('sandbox'); const out={}; const ad=G.citizens.filter(x=>x.alive&&!x.cp&&x.age>=22&&x.age<40&&!excised(x));
  const c=ad.find(x=>x.sex==='F'), o=ad.find(x=>x.sex==='M'); G.mode='life'; G.player=c.cid; G.pInv={condom:2}; CSEL=c.cid; if(!c.ag) initAgent(c); c.ag.act='home';
  let said={me:0,them:0}, qs=0, reqs=0, ans=0, did=0, replies=0, th=0, thO=0; const vols=new Set();
  for(let run=0; run<6; run++){ PX=null; pxStart('partner', o, {init:'you', where:'at home'}); const O=PX.S[o.cid]; O.ar=.3; pxWho(PX,o).care=.8; pxWho(PX,o).bold=.7; msMap(o).voc=.9;
    const plan=['hands','hands','oralR','oralR','vag','vag','vag','vag','vag','vag','vag','vag'];
    for(let i=0;i<plan.length && !PX.ended;i++){ PX.act=plan[i]; pxMinute(); if(PX.ended) break;
      if(PX.q){ qs++; const k=PX.q.opts[0][0]; const before=PX.log.length; pxAnswer(k); ans++; if(PX.ended) break; }
      if(PX.req){ reqs++; const cf=O.cf; document.body.insertAdjacentHTML('beforeend','<div id="pxbox"></div>'); pxRender(); const bt=document.querySelector('[data-px="req"][data-v="1"]'); if(bt){ bt.click(); if(O.cf>cf) did++; } document.querySelectorAll('#pxbox').forEach(e=>e.remove()); }
      if(i===5){ const n0=PX.log.length; pxSay('check'); if(PX.log.filter(x=>/«\d\|/.test(x)).length) replies++; pxSay('good'); } }
    for(const x of PX.log){ const m=x.match(/«(\d)(\|[^»]*)?»/); if(m){ vols.add(m[1]); if(m[2]) said.them++; else said.me++; } if(/“/.test(x)) th++; }
    if(PX.S[o.cid].th) thO++; if(!PX.ended) pxEnd('done'); PX=null; }
  out.said=said; out.vols=[...vols].sort().join(''); out.qs=qs; out.ans=ans; out.reqs=reqs; out.did=did; out.replies=replies; out.th=th; out.partnerThoughtsKept=thO; 
  // the window: two pictures, sounds of both and of the act, tabs, wants; no partner thought shown
  PX=null; pxStart('partner', o, {init:'you', where:'at home'}); PX.act='hands'; PX.view=true; for(let i=0;i<4;i++) pxMinute(); pxRender(); const h=document.querySelector('#pxbox'); out.views=h.querySelectorAll('.msv').length; out.snd=[...new Set((PX.snd||[]).map(x=>x.who))].join(','); out.tabs=h.querySelectorAll('.mstb').length;
  out.partnerThoughtShown=PX.S[o.cid].th ? h.innerHTML.includes(PX.S[o.cid].th.replace(/&/g,'&amp;').replace(/</g,'&lt;')) && !(PX.S[c.cid].th===PX.S[o.cid].th) : false; out.sayOpts=pxSayOpts(PX).length; pxEnd('done'); PX=null; closeModal();
  // a minor is never shown: the picture refuses
  const kid=G.citizens.find(x=>x.alive&&x.age<18&&x.age>=10); out.minorView=kid ? sxViewEl({S:{[kid.cid]:{ar:.5}}, act:null, p:c}, kid) : null;
  // a paid encounter runs on the same window
  const cl=ad.find(x=>x.sex==='M'&&x!==o); PX=null; pxStart('client', cl, {agreed:['hands','oralG'], price:3, where:'in the alley'}); PX.act='oralG'; for(let i=0;i<8&&!PX.ended;i++) pxMinute(); pxRender(); out.client=!!document.querySelector('#pxbox .luyou'); if(!PX.ended) pxEnd('done'); PX=null; closeModal();
  return out; });
console.log(JSON.stringify(r));
const ok=r.said.me>0&&r.said.them>3&&r.vols.length>=2&&r.qs>0&&r.ans>0&&r.reqs>0&&r.did>0&&r.replies>0&&r.th>5&&r.partnerThoughtsKept>0&&r.views===2&&/You/.test(r.snd)&&/Both/.test(r.snd)&&r.tabs===3&&!r.partnerThoughtShown&&r.sayOpts>=4&&r.minorView===null&&r.client&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
