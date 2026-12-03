// the creation screen's genital view: hers whole/close, at rest/lips parted; his soft/hard; lit, owned by the candidate, no errors
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.click('[data-life="sandbox"]'); await p.waitForTimeout(1200);
const lit=async()=>{ for(let k=0;k<40;k++){ const ok=await p.evaluate(()=>{ const g=document.querySelector('#crsvg g[data-hf]'); return !!(g && g.hasAttribute('data-hfs')); }); if(ok) return true; await p.waitForTimeout(250);} return false; };
const shot=async n=>{ const ok=await lit(); const el=await p.$('#crsvg'); await el.screenshot({path:__OUT+`lc_gen_${n}.png`}); const own=await p.evaluate(()=>[...HFC.values()].map(e=>e.o).filter(o=>o===LC.c.cid).length); console.log(n, 'lit', ok, 'pictures owned by the candidate', own); };
await p.selectOption('[data-lc="sex"]','F'); await p.waitForTimeout(500); await p.click('[data-crv="4"]'); await shot('F_whole_rest');
await p.click('[data-lcg="pose"][data-v="part"]'); await shot('F_whole_part');
await p.click('[data-lcg="close"][data-v="true"]'); await shot('F_close_part');
await p.click('[data-lcg="pose"][data-v="rest"]'); await shot('F_close_rest');
await p.selectOption('[data-lc="sex"]','M'); await p.waitForTimeout(500); await p.click('[data-lcg="close"][data-v="false"]'); await shot('M_whole_soft');
await p.click('[data-lcg="ar"][data-v="1"]'); await shot('M_whole_hard');
await p.click('[data-lcg="close"][data-v="true"]'); await shot('M_close_hard');
await p.click('[data-crv="0"]'); await p.waitForTimeout(800); console.log('back to the body view', await p.evaluate(()=>!!document.querySelector('#crsvg .crmug')));
console.log('errors', JSON.stringify(errs)); await b.close(); })();
