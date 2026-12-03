const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const r=await p.evaluate(()=>{ G.policy.field='off'; setSpeed(0); for(let i=0;i<1440*15;i++){ step(); if(G.med<30) G.med=30; }
  const seen=new Set(), st={}; const add=(k,v=1)=>st[k]=(st[k]||0)+v;
  for(const c of G.citizens.concat(G.graves||[])) for(const e of ((c.rp||{}).sx||[])){ if(!e.sim||seen.has(e.id)) continue; seen.add(e.id); const S=e.sim; if(S.forced){ add('assault'); continue; }
    const k=e.kind; add('n_'+k); add('dur_'+k, e.dur); add('fore_'+k, S.fore);
    for(const [cid,v] of Object.entries(S.or)){ const x=byCid(cid)||(G.graves||[]).find(g=>g.cid===cid); if(!x) continue; const sx=isF(x)?'F':'M'; const role=k==='paid'?(x.sw?'worker':'client'):k; add(`or_${sx}_${role}_n`); if(v) add(`or_${sx}_${role}_y`); }
    for(const ph of S.ph){ add('act_'+ph.k); add('actmin_'+ph.k, ph.min||0); if(ph.n&&/Abandoned/.test(ph.n)) add('abandon'); }
    add('inj', S.inj.length); if(S.prot==='condom'){ add('condom'); if(S.br) add('broke'); } }
  const pct=(y,n)=>n?Math.round(100*(st[y]||0)/st[n])+'% of '+st[n]:'-';
  const summ={encounters:seen.size, assaults:st.assault||0, avgDur:Object.fromEntries(['partner','casual','affair','paid'].map(k=>[k,st['n_'+k]?(st['dur_'+k]/st['n_'+k]).toFixed(1):'-'])), avgFore:Object.fromEntries(['partner','paid'].map(k=>[k,st['n_'+k]?(st['fore_'+k]/st['n_'+k]).toFixed(1):'-'])),
    orgasm:Object.fromEntries(['M_partner','F_partner','M_casual','F_casual','M_client','F_worker','M_worker','F_client'].map(k=>[k,(r=>r.includes('undefined')?'no samples':r)(pct(`or_${k}_y`,`or_${k}_n`))])),
    acts:Object.fromEntries(['vaginal','oral','anal'].map(k=>[k,(st['act_'+k]||0)+' · avg '+(st['act_'+k]?(st['actmin_'+k]/st['act_'+k]).toFixed(1):'-')+' min'])), injuries:st.inj||0, abandoned:st.abandon||0, condomBreak:(st.broke||0)+'/'+(st.condom||0)};
  const c=G.citizens.find(c=>c.alive&&!c.gone&&c.rp&&(c.rp.sx||[]).filter(e=>e.sim&&!e.sim.forced).length>=2);
  return {summ, sel:c&&c.cid, eid:c&&c.rp.sx.find(e=>e.sim).id};});
console.log(JSON.stringify(r.summ,null,1));
if(r.sel){ await p.evaluate(cid=>{ CSEL=cid; CTAB="repro"; location.hash='#citizens'; refresh(true); }, r.sel); await p.waitForTimeout(400);
  await p.click(`.sxrow[data-sxe="${r.eid}"]`); await p.waitForTimeout(400);
  const txt=await p.evaluate(()=>{ const m=document.querySelector('#mbody'); return m&&m.textContent.trim()?m.textContent.replace(/\s+/g,' ').slice(0,400):'no record window'; });
  console.log(txt); await p.screenshot({path:__OUT+'sxsim_ui.png'}); }
console.log('errors',errs.slice(0,3)); await b.close();})();
