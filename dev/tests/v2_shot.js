const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
const VW=+(process.argv[2]||1500), D=__OUT;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:VW,height:VW<600?844:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const ids=await p.evaluate(()=>{ setSpeed(0); G.fieldLvl=0; G.policy.field='off'; for(let i=0;i<1440*40;i++){ step(); if(G.med<30) G.med=30; }
  const W=G.citizens.filter(c=>c.alive&&!c.gone&&isF(c)&&c.rp&&c.age>=20&&c.age<45&&!c.rp.preg);
  const men=W.find(c=>c.rp.cycling&&c.rp.cd<=c.rp.bleed&&c.rp.cd>=1)||W[0];
  const pg=W.find(c=>c!==men); const m=G.citizens.find(c=>c.alive&&!isF(c)&&c.age>20); startPregnancy(pg,m,.5,{d0:30*7,n:1}); pg.rp.preg.known=true; pg.rp.preg.fw=fwExp(32); for(let d=0;d<3;d++){ G.t+=1440; reproDaily(pg); }
  const bv=W.find(c=>c!==men&&c!==pg); const V=vgOf(bv); V.An=.8; V.L=.2; V.Y=.5; for(let d=0;d<3;d++){ G.t+=1440; reproDaily(bv); } bv.rp.cx={cin:2}; bv.rp.vg.bart={mm:18,side:"L",abs:0}; bv.rp.vg.polyp={mm:9};
  const old=G.citizens.find(c=>c.alive&&!c.gone&&isF(c)&&c.rp&&c.age>=52); if(old){ old.rp.pf=.4; for(let d=0;d<3;d++){ G.t+=1440; reproDaily(old); } }
  return {men:men.cid, pg:pg.cid, bv:bv.cid, old:old&&old.cid}; });
console.log(JSON.stringify(ids));
for(const [k,cid] of Object.entries(ids)){ if(!cid) continue;
  await p.evaluate(cid=>{ CSEL=cid; CTAB="repro"; location.hash='#citizens'; refresh(true); }, cid); await p.waitForTimeout(400);
  await p.evaluate(()=>{ const x=document.getElementById('rp-ov'); if(x) x.scrollIntoView(); }); await p.waitForTimeout(150); await p.screenshot({path:D+`v2_${VW}_${k}_ov.png`});
  if(k==='men'){ await p.evaluate(()=>document.getElementById('rp-cyc').scrollIntoView()); await p.waitForTimeout(150); await p.screenshot({path:D+`v2_${VW}_${k}_cyc.png`}); }
  for(const v of (k==='bv'?['front','cervix','vulva','flora']:k==='old'?['side','vulva']:['front'])){ await p.evaluate(v=>{ const bt=document.querySelector(`[data-gyv="${v}"]`); if(bt){ bt.click(); } const x=document.getElementById('rp-org'); if(x) x.scrollIntoView(); }, v); await p.waitForTimeout(250); await p.screenshot({path:D+`v2_${VW}_${k}_${v}.png`}); } }
const bad=await p.evaluate(()=>{ const out=[]; for(const c of G.citizens.filter(c=>c.alive&&c.rp)){ try{ const h=reproTab(c)+(isF(c)&&c.age>=18?gynFront(c)+gynSide(c)+gynSpeculum(c, {})+gynVulva(c)+gynFlora(c):""); if(/NaN|undefined/.test(h.replace(/data-[a-z]+="[^"]*"/g,''))) out.push([c.cid,(h.match(/.{60}(NaN|undefined).{40}/)||[''])[0]]); }catch(e){ out.push([c.cid,e.message]); } } return out.slice(0,5); });
console.log('bad',JSON.stringify(bad)); console.log('errors',errs.slice(0,3)); await b.close();})();
