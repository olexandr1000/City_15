const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const id=await p.evaluate(()=>{ setSpeed(0); return G.citizens.filter(c=>c.alive&&!c.gone&&!isF(c)&&c.rp&&c.age>=20&&c.age<40&&!excised(c))[3].cid; });
await p.evaluate(cid=>{ CSEL=cid; CTAB="repro"; location.hash='#citizens'; refresh(true); }, id); await p.waitForTimeout(300);
await p.evaluate(()=>{ document.querySelector('[data-gyv="ext"]').click(); }); await p.waitForTimeout(2500);
await p.evaluate(()=>document.querySelector('[data-ejv="1"]').click());
let bad=0, maxIn=0, n=0, w=0; for(let k=0;k<160;k++){ await p.waitForTimeout(90); const r=await p.evaluate(()=>{ const R=EJRUN; if(!R||!R.go) return null; const a=document.querySelector('canvas[data-eja]'); const d=a.getContext('2d').getImageData(0,0,a.width,a.height).data, B=R.aBox; let out=0, inn=0; for(let y=0;y<a.height;y++) for(let x=0;x<a.width;x++){ if(d[(y*a.width+x)*4+3]){ if(B&&x>=B[0]&&x<B[2]&&y>=B[1]&&y<B[3]) inn++; else out++; } } return {out, inn, w:a.width, air:R.parts.filter(q=>q.st===0).length}; }); if(!r) continue; n++; w=r.w; if(r.out) bad++; if(r.inn>maxIn) maxIn=r.inn; }
console.log('samples', n, 'air width', w, 'frames with pixels outside box', bad, 'max px drawn', maxIn, 'errors', JSON.stringify(errs)); await b.close(); })();
