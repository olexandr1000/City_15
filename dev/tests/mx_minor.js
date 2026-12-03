const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); const out=[]; const m=G.citizens.find(c=>c.alive&&!isF(c)&&c.rp&&c.age>=22&&!excised(c)); for(const age of [12,16,17,18]){ const x=JSON.parse(JSON.stringify(m)); x.cid=String(400000+age); x.age=age; let h=''; try{ VVZ=true; h=rpSvg(x,'ext'); }catch(e){ h='ERR '+e.message; } VVZ=false; out.push({age, len:h.length, svg:/<svg/.test(h), hf:/data-hf=/.test(h), head:h.replace(/<[^>]+>/g,' ').trim().slice(0,60)}); } return out; });
console.log(JSON.stringify(r)); console.log('errors',errs.slice(0,2)); await b.close();})();
