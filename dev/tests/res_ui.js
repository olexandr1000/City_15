const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
await p.evaluate(()=>{ setSpeed(0); for(let i=0;i<1440*12;i++) step(); location.hash='#res'; refresh(true); });
await p.waitForTimeout(500); await p.screenshot({path:__OUT+'resui_camps.png'});
await p.click('[data-rt="people"]'); await p.waitForTimeout(200);
const first=await p.$('[data-rsel]'); if(first) await first.click(); await p.waitForTimeout(300); await p.screenshot({path:__OUT+'resui_people.png'});
await p.click('[data-rt="intel"]'); await p.waitForTimeout(200); await p.screenshot({path:__OUT+'resui_intel.png'});
await p.click('[data-rt="log"]'); await p.waitForTimeout(200); await p.screenshot({path:__OUT+'resui_log.png'});
// sweep order from the intel tab
await p.click('[data-rt="intel"]'); await p.waitForTimeout(100); await p.click('[data-rsweep="S5"]'); await p.waitForTimeout(200);
console.log('sweep inc', await p.evaluate(()=>G.inc.filter(i=>i.type==='sweep').length));
console.log('errors', errs.slice(0,3)); await b.close();})();
