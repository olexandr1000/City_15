const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
const VW=+(process.argv[2]||1500), D=__OUT;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:VW,height:VW<600?844:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
await p.evaluate(()=>{ setSpeed(0); G.fieldLvl=0; G.policy.field='off'; });
for(let d=0; d<40; d++) await p.evaluate(()=>{ for(let i=0;i<1440;i++){ step(); if(G.med<30) G.med=30; } });
const ids=await p.evaluate(()=>{
  const M=G.citizens.filter(c=>c.alive&&!c.gone&&!isF(c)&&c.rp&&c.age>=20&&!excised(c));
  const m1=M.filter(c=>(andOf(c).ej||[]).length>2).sort((a,b)=>b.rp.sc-a.rp.sc)[0]||M[0];
  const old=M.filter(c=>c.age>=58)[0]||M[1]; old.rp.dx.bph={sev:.7,since:0,known:true}; for(let i=0;i<20;i++) andDaily(old);
  return {m1:m1.cid, old:old.cid}; });
console.log(JSON.stringify(ids));
for(const [k,cid] of Object.entries(ids)){
  await p.evaluate(cid=>{ CSEL=cid; CTAB="repro"; location.hash='#citizens'; refresh(true); }, cid); await p.waitForTimeout(400);
  for(const sec of ['ov','hor','fert']){ await p.evaluate(s=>{ const x=document.getElementById('rp-'+s); if(x) x.scrollIntoView(); }, sec); await p.waitForTimeout(150); await p.screenshot({path:D+`mt_${VW}_${k}_${sec}.png`}); }
  for(const v of ['front','side','testis','ext','micro']){ await p.evaluate(v=>{ const bt=document.querySelector(`[data-gyv="${v}"]`); if(bt) bt.click(); const x=document.getElementById('rp-org'); if(x) x.scrollIntoView(); }, v); await p.waitForTimeout(200); await p.screenshot({path:D+`mt_${VW}_${k}_${v}.png`}); }
}
const bad=await p.evaluate(()=>{ const out=[]; for(const c of G.citizens.filter(c=>c.alive&&c.rp&&!isF(c))){ try{ const h=reproTab(c)+(c.age>=18?andFront(c)+andSide(c)+andTestis(c)+gynVulva(c)+andMicro(c)+andChart(c):""); if(/NaN|undefined/.test(h.replace(/data-[a-z]+="[^"]*"/g,''))) out.push([c.cid,(h.match(/.{60}(NaN|undefined).{40}/)||[''])[0]]); }catch(e){ out.push([c.cid,e.message]); } } return out.slice(0,5); });
console.log('bad',JSON.stringify(bad)); console.log('errors',errs.slice(0,3)); await b.close();})();
