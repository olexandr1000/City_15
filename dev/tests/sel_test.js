const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1500,900],[420,850]]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
await p.evaluate(()=>{ setSpeed(0); for(let i=0;i<1440*25;i++) step(); location.hash='#res'; refresh(true); });
await p.click('[data-rt="people"]'); await p.waitForTimeout(200);
const rows=await p.$$('tr[data-rsel]'); await rows[rows.length-1].scrollIntoViewIfNeeded(); await rows[rows.length-1].click(); await p.waitForTimeout(900);
const a=await p.evaluate(()=>Math.round($('#rdossier').getBoundingClientRect().top));
await p.screenshot({path:`${__OUT}sel_res_${w}.png`});
await p.evaluate(()=>{ location.hash='#graves'; refresh(true); }); await p.waitForTimeout(200);
const g=await p.$$('tr[data-g]'); if(g.length){ await g[g.length-1].scrollIntoViewIfNeeded(); await g[g.length-1].click(); await p.waitForTimeout(900); }
const c=await p.evaluate(()=>Math.round($('#gfile').getBoundingClientRect().top));
await p.screenshot({path:`${__OUT}sel_grave_${w}.png`});
console.log(w, 'res panel top', a, 'grave panel top', c, 'grave rows', g.length); await p.close(); }
console.log('errors',errs); await b.close();})();
