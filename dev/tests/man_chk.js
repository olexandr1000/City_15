const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE);await p.click('#begin');
const t=await p.evaluate(()=>{location.hash='#manual';refresh(true);vManual(true);return [...document.querySelectorAll('.manual h3')].map(h=>h.textContent).join(' / ');});
console.log(t);console.log('errors',errs);await b.close();})();
