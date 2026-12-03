const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const r=await p.evaluate(()=>{ G.policy.field='off'; setSpeed(0); for(let i=0;i<1440*25;i++){ step(); if(G.med<30) G.med=30; }
  for(let k=0;k<3;k++){ const v=pick(G.citizens.filter(c=>c.alive&&!c.gone&&c.rp&&c.age>=18)), pp=pick(G.citizens.filter(c=>c.alive&&!c.gone&&c.rp&&c.age>=18&&!isF(c)&&c!==v)); saEvent(pp, v, "a stairwell"); }
  const bad=[], kinds={}; let n=0;
  for(const c of G.citizens.concat(G.graves||[])) for(const e of ((c.rp||{}).sx||[])){ if(!e.sim) continue; n++; kinds[e.kind]=(kinds[e.kind]||0)+1;
    let h=''; try{ h=sxRecordHtml(c,e); }catch(err){ bad.push(e.kind+': '+err.message); continue; }
    if(/NaN|undefined/.test(h.replace(/data-[a-z]+="[^"]*"/g,''))) bad.push(e.kind+': '+(h.match(/.{60}(NaN|undefined).{40}/)||[''])[0]); }
  let ov=''; try{ for(const c of G.citizens.filter(c=>c.rp&&c.age>=18).slice(0,60)) ov+=sxSection(c); }catch(err){ bad.push('section: '+err.message); }
  if(/NaN/.test(ov)) bad.push('section NaN: '+(ov.match(/.{60}NaN.{30}/)||[''])[0]);
  return {n, kinds, bad:bad.slice(0,10), badN:bad.length}; });
console.log(JSON.stringify(r,null,1)); console.log('errors',errs.slice(0,3)); await b.close();})();
