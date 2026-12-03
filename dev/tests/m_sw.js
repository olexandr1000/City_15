const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
const VW=+(process.argv[2]||390), D=__OUT;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:VW,height:VW<600?844:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
await p.evaluate(()=>{ setSpeed(0); G.fieldLvl=0; G.policy.field='off'; });
for(let d=0; d<10; d++) await p.evaluate(()=>{ for(let i=0;i<1440;i++){ step(); } });
const cid=await p.evaluate(()=>{ const c=G.citizens.find(c=>c.alive&&!c.gone&&!isF(c)&&c.rp&&c.age>=22&&c.age<45&&!excised(c)&&!genGenes(c).circ); CSEL=c.cid; CTAB="repro"; location.hash='#citizens'; refresh(true); return c.cid; });
await p.waitForTimeout(400); await p.click('[data-gyv="ext"]'); await p.waitForTimeout(200);
const out=[];
for(const v of ['live','0','1']){ await p.click(`[data-extv="${v}"]`); await p.waitForTimeout(250); await p.evaluate(()=>document.getElementById('rp-org').scrollIntoView()); await p.waitForTimeout(100);
  out.push(await p.evaluate(()=>({on:[...document.querySelectorAll('[data-extv].on')].map(x=>x.textContent).join(','), cap:(document.querySelector('.gyp:not([hidden]) p')||{}).textContent, vb:document.querySelector('.gyp:not([hidden]) svg').getAttribute('viewBox')})));
  await p.screenshot({path:D+`msw_${VW}_${v.replace('.','')}.png`}); }
console.log(JSON.stringify(out,null,1));
// a refresh of the tab must keep the chosen level
await p.evaluate(()=>refresh(true)); await p.waitForTimeout(300); console.log('after refresh on:', await p.evaluate(()=>[...document.querySelectorAll('[data-extv].on')].map(x=>x.textContent).join(',')));
const bad=await p.evaluate(()=>{ const out=[]; for(const c of G.citizens.filter(c=>c.alive&&c.rp&&!isF(c)&&c.age>=18)) for(const ar of [null,0,.25,.5,.75,1]){ try{ EXTV=ar===null?null:{cid:c.cid,ar}; const h=rpSvg(c,'ext'); if(/NaN|undefined/.test(h.replace(/data-[a-z]+="[^"]*"/g,''))) out.push([c.cid,ar,(h.match(/.{50}(NaN|undefined).{30}/)||[''])[0]]); }catch(e){ out.push([c.cid,ar,e.message]); } } EXTV=null; return out.slice(0,4); });
console.log('bad',JSON.stringify(bad)); console.log('errors',errs.slice(0,3)); await b.close();})();
