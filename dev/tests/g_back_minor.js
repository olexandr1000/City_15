const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); const out=[]; for(const sx of ['M','F']){ const a=free().find(c=>c.sex===sx&&c.age>25); const x=JSON.parse(JSON.stringify(a)); x.cid=String(+a.cid+7); x.look=JSON.parse(JSON.stringify(lookOf(a))); x.age=12; x.h=150; x.w=40; x.fat=7; x.lean=33; bodyX(x);
  const k=s=>/gb" maskUnits/.test(s); out.push(sx+' back view genital mask: adult '+k(bodyBackSvg(a,true).svg)+', age 12 '+k(bodyBackSvg(x,true).svg)+' | note: '+backNotes(a,bodyModel(a)).find(t=>/Buttocks/.test(t))); } return out; });
console.log(r.join('\n')); await b.close();})();
