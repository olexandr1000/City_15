const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); if(process.argv.includes('nofield')) await p.check('#nofield'); await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); for(let i=0;i<1440*3;i++) step(); let n=0,bad=[],t0=performance.now(),len=0;
  for(const c of G.citizens){ if(!c.alive||c.gone||c.age<18||!c.rp) continue; for(const ps of ['rest','part','strain','wide','spec']) for(const cl of [false,true]) try{ if(!isF(c)&&(ps!=='part'||cl)) continue; if((ps==='wide'||ps==='spec')&&!cl) continue; const s0=ps==='spec'?gynSpeculum(c,{}):gynVulva(c,{pose:ps,close:cl}); if(ps==='spec'&&!/^<svg/.test(s0)) continue; const s=s0; n++; len+=s.length; if(/NaN|undefined|Infinity/.test(s)) bad.push(c.cid+':'+(s.match(/.{60}(NaN|undefined|Infinity).{30}/)||[''])[0]); const d=new DOMParser().parseFromString(s,'image/svg+xml'); if(d.querySelector('parsererror')) bad.push(c.cid+':xml'); }catch(e){ bad.push(c.cid+':'+e.message); } }
  return {n,bad:bad.slice(0,6),nbad:bad.length,ms:Math.round((performance.now()-t0)/n*10)/10,kb:Math.round(len/n/1024)}; });
console.log(JSON.stringify(r), 'pageerrors', errs.length); await b.close();})();
