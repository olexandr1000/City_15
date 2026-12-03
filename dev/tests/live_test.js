const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
const S=__OUT;
await p.goto(__PAGE);await p.click('#begin');
await p.evaluate(()=>{ setSpeed(0); __ow.fast(1); const c=free().find(c=>c.age>50)||free()[0]; c.inj=[]; addInjury(c,'stab','torso',.75,'Test stab','assault'); CSEL=c.cid; CTAB='overview'; location.hash='#citizens'; window.__c=c.cid; });
await p.waitForTimeout(600);
await p.evaluate(()=>{ document.querySelector('canvas.bmon').__mark=1; window.__frames=0; const f=()=>{window.__frames++; requestAnimationFrame(f);}; requestAnimationFrame(f); setSpeed(2); });
const box=await p.$('#dossier'); const bb=await box.boundingBox(); await p.mouse.move(bb.x+bb.width/2, bb.y+300);   // hover over the file
const read=()=>p.evaluate(()=>({hr:document.querySelector('[data-mon=hr]').textContent, nibp:document.querySelector('[data-mon=nibp]').textContent, bp:[...document.querySelectorAll('#dossier .vs b')].map(x=>x.textContent).slice(0,3).join(' '), sameCanvas:!!document.querySelector('canvas.bmon').__mark, t:fmtT(G.t), scroll:document.scrollingElement.scrollTop}));
const log=[]; for(let k=0;k<6;k++){ await p.waitForTimeout(1500); log.push(await read()); }
await p.evaluate(()=>{ window.scrollTo(0, 400); }); await p.waitForTimeout(2000); log.push(await read());
const fps=await p.evaluate(()=>window.__frames);
console.log(JSON.stringify(log,null,0).replace(/},{/g,'}\n{')); console.log('frames in ~11s', fps);
await box.screenshot({path:S+'live1.png'}); await p.waitForTimeout(1200); await box.screenshot({path:S+'live2.png'});
await p.evaluate(()=>{ setSpeed(0); CTAB='body'; drawDossier(); }); await p.waitForTimeout(1500); await (await p.$('canvas.bmon')).screenshot({path:S+'live_mon.png'});
// unit profile live
await p.evaluate(()=>{ USEL=G.units.find(u=>u.alive&&person(u)).id; UTAB='body'; location.hash='#units'; setSpeed(2); }); await p.waitForTimeout(800);
await p.evaluate(()=>{ document.querySelector('#uprof canvas.bmon').__m=1; }); const ub=await (await p.$('#uprof')).boundingBox(); await p.mouse.move(ub.x+100, ub.y+200); await p.waitForTimeout(3000);
console.log('unit canvas kept', await p.evaluate(()=>!!(document.querySelector('#uprof canvas.bmon')||{}).__m), await p.evaluate(()=>fmtT(G.t)));
// clicks still work after patching
await p.evaluate(()=>{ location.hash='#citizens'; }); await p.waitForTimeout(800); await p.click('[data-tab=mind]'); await p.waitForTimeout(300); console.log('tab', await p.evaluate(()=>CTAB));
console.log('errors',errs.slice(0,5)); await b.close();})();
