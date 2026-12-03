const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE);await p.selectOption('#diff','sandbox');if(process.argv.includes('nofield')) await p.check('#nofield'); await p.click('#begin');
const info=await p.evaluate(()=>{ setSpeed(0); const out=[]; const cards=[]; let n=0;
  for(const c of G.citizens.filter(c=>c.alive)){ for(const back of [0,1]) for(const ex of [true,false]){ n++; let svg; try{ svg=(back?bodyBackSvg:bodyFigureSvg)(c,ex).svg; }catch(e){ out.push('THROW '+c.name+' '+c.age+' back'+back+' ex'+ex+' '+e.message+' '+(e.stack||'').split('\n')[1]); continue; }
    const m=svg.match(/.{60}(NaN|undefined|Infinity).{40}/); if(m){ out.push(c.name+' '+c.age+' back'+back+' ex'+ex+' :: '+m[0]); if(cards.length<6){ const M=bodyModel(c); cards.push(`<div>${svg}<div style="color:#ccc;font:11px sans-serif">${c.name}</div></div>`); } } } }
  document.body.innerHTML=`<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:6px;background:var(--bg)">${cards.join('')}</div>`; return [n+' figures'].concat(out.slice(0,14)); });
console.log(info.join('\n'));
await p.waitForTimeout(300); await p.screenshot({path:__OUT+'b_dbg.png', fullPage:true});
console.log('errors', errs.filter(e=>!/hidden/.test(e)).slice(0,3)); await b.close();})();
