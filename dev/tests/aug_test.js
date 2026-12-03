const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
const S=__OUT;
await p.goto(__PAGE);await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); G.autoPause=false; const out={};
  const run=(d)=>{ for(let k=0;k<d*1440&&!G.over;k++){ if(k%600===0){ G.conf=Math.max(G.conf,60); G.credits=Math.max(G.credits,6000); G.med=Math.max(G.med,40);} step(); } };
  out.catalogue=Object.keys(AUGS).length+' implants, '+Object.keys(AUG_CAT).length+' categories, '+Object.keys(PROCT).length+' procedures, '+Object.keys(FAULTS).length+' faults, '+AUG_COMBOS.length+' combinations';
  out.kits=G.units.map(u=>`${u.des}: ${augLevel(u)[0]} [${Object.keys(u.aug).join(',')}]`);
  run(3);
  out.afterDays=G.units.map(u=>{const f=u.afx||{}; return `${u.des} force×${augForce(u).toFixed(2)} arm${Math.round((f.arm||0)*100)} kcal${Math.round((f.kcal||0)*100)} nl${neuralLoad(u).toFixed(1)}/${neuralCap(u,person(u)).toFixed(1)} rej${Math.max(0,...Object.values(u.aug).map(a=>a.rej||0)).toFixed(2)}`;});
  // surgery on an officer
  const u=G.units.find(x=>x.alive&&person(x)&&rankIx(x.rank)>=6)||G.units.find(x=>x.alive); u.rank='OfC'; u.task=null; u.loc='S1';
  const seq=['stim_pump','adrenal_pump','cardiac_regulator','thermal_eye'];
  out.surg=[];
  for(const k of seq){ u.task=null; u.augDown=0; u.restStart=(Math.floor(G.t/60)+12)%24; if(augCheck(u,k)){ out.surg.push(k+': '+augCheck(u,k)); continue; } installAug(u,k); let h=0; while(u.task&&h<24*40){ step(); h++; if(h%60===0){} } for(let m=0;m<60*24*40&&u.task&&u.task.k==='recover';m++) step(); out.surg.push(`${k}: ${u.aug[k]?'installed':'NOT installed'} ${person(u).alive?'':'(DIED '+person(u).cause+')'} rec=${u.record.slice(-3).map(x=>x.x).join(' / ')}`); if(!person(u).alive) break; }
  out.combos=activeCombos(u).map(c=>c.n); out.fx=JSON.stringify(u.afx);
  if(!u.reflexAdded && person(u).alive){ u.aug.reflex={integ:100,since:G.t,rej:0,cal:100,fault:null}; augDaily(u, person(u)); out.storm=activeCombos(u).map(c=>c.n); out.vfRisk=person(u).augPh.vf; }
  // elective leg
  const v=G.units.find(x=>x!==u&&x.alive&&person(x)); v.rank='i1'; v.task=null; v.loc='S1'; v.restStart=(Math.floor(G.t/60)+12)%24; installAug(v,'cyber_leg'); for(let m=0;m<60*24*45&&v.task;m++) step();
  const vp=person(v); out.leg={installed:!!v.aug.cyber_leg, limbs:limbsText(vp), aids:(vp.aids||[]).map(a=>a.k+(a.cyber?'*':'')+':'+a.src), mob:vp.mob, rec:v.record.slice(-4).map(x=>x.x)};
  // no HELIX for 20 days
  G.units.filter(x=>x.div==='HELIX').forEach(x=>{ x.div='UNION'; });
  run(20);
  out.noHelix=G.units.filter(x=>x.alive).map(x=>`${x.des}: ${Object.entries(x.aug).filter(([k,a])=>a.fault||a.dead||a.integ<50||a.rej>.4).map(([k,a])=>`${k}(${Math.round(a.integ)}% rej${Math.round(a.rej*100)}${a.fault?' '+a.fault.k:''}${a.dead?' DEAD':''})`).join(', ')}`).filter(x=>!x.endsWith(': '));
  out.icdEvents=G.citizens.filter(c=>c.ph).flatMap(c=>c.ph.ev.filter(e=>e.k==='icd').map(e=>e.x)).slice(0,3);
  out.rej=G.units.filter(x=>x.alive).map(x=>x.des.split('.').pop()+':'+Object.entries(x.aug).map(([k,a])=>k.slice(0,6)+Math.round(a.rej*100)).join(' ')).slice(0,4); out.deaths=G.deaths.filter(d=>G.citizens.find(c=>c.cid===d.cid&&c.cp!==null&&c.cp!==undefined)).map(d=>d.cause);
  USEL=u.alive?u.id:G.units.find(x=>x.alive).id; UTAB='augs'; location.hash='#units';
  return out; });
console.log(JSON.stringify(r,null,1));
await p.waitForTimeout(700); await (await p.$('#uprof')).screenshot({path:S+'aug_tab.png'});
await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.remove(); }); await p.click('[data-augcat=limb]'); await p.waitForTimeout(300); console.log('cat filter', await p.evaluate(()=>AUGCAT));
console.log('errors',errs.slice(0,5)); await b.close();})();
