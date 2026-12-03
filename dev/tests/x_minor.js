const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); const out=[]; const girls=G.citizens.filter(c=>c.alive&&!c.gone&&isF(c)&&c.rp).slice(0,4); for(const c of girls){ c.age=[12,16,17,17][out.length]; CSEL=c.cid; CTAB="repro"; location.hash='#citizens'; refresh(true); const m=document.querySelector('main')||document.body; out.push({age:c.age, tabs:document.querySelectorAll('[data-gyv]').length, ex:document.querySelectorAll('[data-exv2]').length, svgHf:document.querySelectorAll('g[data-hf]').length, note:/Not examined under 18/.test(m.textContent), spec:gynSpeculum(c,{}).slice(0,60)}); } return out; });
console.log(JSON.stringify(r), 'errors', errs.slice(0,3)); await b.close();})();
