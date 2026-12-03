const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:950}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE);
await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(500);
console.log('header', await p.evaluate(()=>$('#clk2').textContent+' | credits '+[...document.querySelectorAll('#vitals .vital')].find(v=>/Credits/.test(v.textContent)).querySelector('b').textContent));
// drain everything, then let days pass: nothing should end it
await p.evaluate(()=>{ setSpeed(0); G.credits=-5000; G.med=0; G.conf=0; });
await p.evaluate(()=>{ location.hash='#directives'; }); await p.waitForTimeout(600);
await p.click('[data-sb="7"]'); await p.waitForTimeout(300);
console.log('after 7 days at zero confidence:', await p.evaluate(()=>`over=${G.over} conf=${Math.round(G.conf)} credits=${G.credits} med=${G.med} day=${Math.floor(G.t/1440)+1}`));
await p.evaluate(()=>{ G.conf=0; __ow.fast(25); });
console.log('past day 30:', await p.evaluate(()=>`over=${G.over} commended=${G.commended} modal=${!$('#modal').hidden ? $('#mtitle').textContent : 'none'} day=${Math.floor(G.t/1440)+1}`));
const before=await p.evaluate(()=>G.citizens.length); await p.evaluate(()=>{ location.hash='#directives'; refresh(true); }); await p.waitForTimeout(300); await p.click('[data-sb="train"]'); await p.waitForTimeout(200);
console.log('train added', await p.evaluate(()=>G.citizens.length)-before);
await p.fill('#sbconf','85'); await p.dispatchEvent('#sbconf','input'); console.log('confidence set to', await p.evaluate(()=>G.conf));
await p.screenshot({path:__OUT+'sandbox.png'});
// save and resume keeps the mode
await p.evaluate(()=>save()); await p.reload(); await p.waitForTimeout(400);
console.log('resume visible', await p.locator('#resume').isVisible()); await p.click('#resume'); await p.waitForTimeout(400);
console.log('after resume', await p.evaluate(()=>`sandbox=${G.sandbox} ${$('#clk2').textContent}`));
// a normal game still ends at zero confidence
await p.evaluate(()=>{ try{localStorage.clear()}catch(e){} }); await p.reload(); await p.selectOption('#diff','standard'); await p.click('#begin');
console.log('standard game at zero confidence:', await p.evaluate(()=>{ setSpeed(0); G.conf=-40; __ow.fast(1); return `over=${G.over} sandbox=${G.sandbox} conf=${Math.round(G.conf)}`; }));
console.log('errors',errs.slice(0,3)); await b.close();})();
