// Windows and their layout on a phone: while any window is open the page behind it does not scroll (wheel or touch), and it comes back to
// exactly where it was on close; in the life-mode windows no two pieces overlap, no block touches the next (at 320 and 390 px wide, with and
// without the picture, and in an encounter with a question open), nothing spills sideways, and the pinned pulse panel folds without the page jumping.
const {chromium}=require('playwright');
const AUDIT=()=>{ const root=document.querySelector('#mbody'), out=[];
  const st=document.createElement('style'); st.textContent='.luhero,.msbar,.lunewp{position:static!important}'; document.head.appendChild(st);
  const vis=e=>{ const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden'||e.closest('.msq')) return false; for(let a=e;a;a=a.parentElement) if(a.hidden) return false; return true; }; // .msq: the picture's crossfade layer, laid over it on purpose
  const clip=e=>{ let q=e.getBoundingClientRect(), r={l:q.left,t:q.top,r:q.right,b:q.bottom}; for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){ const cs=getComputedStyle(a); if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){ const k=a.getBoundingClientRect(); r={l:Math.max(r.l,k.left),t:Math.max(r.t,k.top),r:Math.min(r.r,k.right),b:Math.min(r.b,k.bottom)}; } } return r; };
  const leaf=[...root.querySelectorAll('*')].filter(e=>(!e.closest('svg')||e.tagName==='svg')&&!(e.tagName==='svg'&&e.closest('.lustrip'))&&vis(e)&&(e.tagName==='svg'||e.tagName==='BUTTON'||e.tagName==='I'||(!e.closest('button')&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))));
  const R=leaf.map(e=>({e,r:clip(e)})).filter(x=>x.r.r-x.r.l>1&&x.r.b-x.r.t>1), box=root.getBoundingClientRect(), nm=e=>e.tagName+'.'+(typeof e.className==='string'?e.className:'')+' '+(e.textContent||'').trim().slice(0,20);
  for(const x of R) if(x.r.r>box.right+.5||x.r.l<box.left-.5) out.push('overflow '+nm(x.e));
  for(let i=0;i<R.length;i++) for(let j=i+1;j<R.length;j++){ const a=R[i],b=R[j]; if(a.e.contains(b.e)||b.e.contains(a.e)) continue; if(Math.min(a.r.r,b.r.r)-Math.max(a.r.l,b.r.l)>1.5&&Math.min(a.r.b,b.r.b)-Math.max(a.r.t,b.r.t)>1.5) out.push('overlap '+nm(a.e)+' x '+nm(b.e)); }
  const kids=[...document.querySelector('#msbox,#pxbox').children].filter(vis).map(e=>e.getBoundingClientRect()).filter(r=>r.height>0);
  for(let i=1;i<kids.length;i++) if(kids[i].top-kids[i-1].bottom<6) out.push('blocks touch at '+Math.round(kids[i].top));
  st.remove(); return out; };
(async()=>{const b=await chromium.launch(); const errs=[], res={};
for(const w of [320,390]){ const ctx=await b.newContext({viewport:{width:w,height:700},isMobile:true,hasTouch:true}); const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
  const ev=(f,a)=>p.evaluate(f,a);
  await ev(()=>{ newGame('sandbox'); const c=G.citizens.find(x=>x.alive&&!x.cp&&x.sex==='F'&&x.age>=22&&x.age<38&&!excised(x)&&!partnerOf(x)); G.mode='life'; G.player=c.cid; CSEL=c.cid; location.hash='#you'; enter(); if(!c.ag) initAgent(c); c.ag.act='home'; refresh(true); });
  if(w===390){ // the page behind a window stays put
    await ev(()=>{ document.body.style.minHeight='3000px'; window.scrollTo(0,400); }); const y0=await ev(()=>window.scrollY);
    await ev(()=>openModal('Test','<p>x</p>')); await p.waitForTimeout(100); await p.mouse.move(195,650); await p.mouse.wheel(0,600); await p.waitForTimeout(200);
    res.lockY=await ev(()=>[window.scrollY, document.body.style.position, Math.round(document.body.getBoundingClientRect().top)]);
    await ev(()=>closeModal()); await p.waitForTimeout(100); res.back=await ev(()=>[window.scrollY, document.body.style.position]); res.y0=y0; await ev(()=>{ document.body.style.minHeight=''; window.scrollTo(0,0); }); }
  const au=async k=>{ await p.waitForTimeout(200); const r=await ev(AUDIT); if(r.length) res[w+' '+k]=r.slice(0,6); };
  await ev(()=>{ MS=null; msStart(); MS.p.rp.msLast={pl:'bed',pos:'side',dress:'bare',lube:'',fant:''}; msRender(); }); await au('step1');
  await ev(()=>{ MS.step=2; msRender(); }); await au('step2'); await ev(()=>{ MS.step=3; msRender(); }); await au('step3');
  await ev(()=>{ document.querySelector('[data-ms="begin"]').click(); for(let i=0;i<5;i++){ MS.ev=null; msMinute(1); } MS.ev=null; msRender(); }); await au('session');
  if(w===390){ res.fold=await ev(async()=>{ const sh=document.querySelector('.sheet'); sh.scrollTop=0; let prev=null, jumps=0, flips=0, st=false; for(let y=0;y<sh.scrollHeight-sh.clientHeight;y+=6){ sh.scrollTop=y; sh.dispatchEvent(new Event('scroll')); const f=document.querySelector('.lufeed').getBoundingClientRect().top+sh.scrollTop; if(prev!==null&&Math.abs(f-prev)>.5) jumps++; prev=f; const s2=sh.classList.contains('lustuck'); if(s2!==st){ flips++; st=s2; } } sh.scrollTop=0; sh.dispatchEvent(new Event('scroll')); return {jumps, flips}; }); }
  await ev(()=>{ MS.view=true; msRender(); }); for(let i=0;i<30;i++){ await p.waitForTimeout(400); if(await ev(()=>document.querySelectorAll('#msvh image').length)) break; } await ev(()=>msRender()); await au('picture');
  await ev(()=>{ MS.ar=1.02; MS.ref=0; MS.ev=null; msMinute(1); MS.ev=null; MS.stage='after'; msRender(); }); await au('after');
  await ev(()=>{ msEnd('hand'); }); await au('done');
  await ev(()=>{ MS=null; closeModal(); const o=G.citizens.find(x=>x.alive&&!x.cp&&x.sex==='M'&&x.age>=22&&x.age<40&&!excised(x)); pxStart('partner',o,{init:'you',where:'at home'}); PX.act='hands'; for(let i=0;i<4;i++) pxMinute(); PX.q={t:'Do you like that?',opts:[['yes','Yes, keep going'],['slow','Slower'],['no','Not really']]}; pxRender(); }); await au('encounter');
  await ev(()=>{ PX.q=null; pxEnd('stop'); pxRender(); }); await au('encounter end');
  await ctx.close(); }
console.log(JSON.stringify(res));
const lay=Object.keys(res).filter(k=>/^\d+ /.test(k));
// while pinned the document has no scroll of its own (scrollY reads 0); the page is held where it was by its top offset
const ok=res.lockY&&res.lockY[0]===0&&res.lockY[1]==='fixed'&&res.lockY[2]===-400&&res.back[0]===400&&res.back[1]===''&&res.fold&&res.fold.jumps===0&&res.fold.flips===1&&!lay.length&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
