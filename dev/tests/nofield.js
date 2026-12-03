// sandbox "suppression field never on": nobody has ever been affected by the field. Bodies at the start, children growing up,
// and 30 days on; compared with an ordinary sandbox city.
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); const hid0=await p.evaluate(()=>document.getElementById('nofieldrow').hidden); await p.selectOption('#diff','sandbox'); const hid1=await p.evaluate(()=>document.getElementById('nofieldrow').hidden);
await p.screenshot({path:__OUT+'nofield_start.png'}); console.log('option row hidden before/after choosing sandbox', hid0, hid1);
const probe=()=>{ const L=G.citizens.filter(c=>c.alive&&!c.gone&&c.rp), F=L.filter(c=>c.sex==='F'&&c.age<45&&!c.rp.dx.meno), M=L.filter(c=>c.sex==='M');
  const ch=G.infants.filter(n=>n.alive), ages=ch.map(n=>(G.t-n.born)/525960);
  return {field:G.fieldLvl, pol:G.policy.field, aware:G.aware, noField:!!G.noField, conf:Math.round(G.conf),
    womenUnder45:F.length, cycling:F.filter(c=>c.rp.cycling).length, fieldAmen:L.filter(c=>c.rp.dx.fieldAmen).length, fieldHypo:L.filter(c=>c.rp.dx.fieldHypo).length,
    pregnant:L.filter(c=>c.rp.preg).length, lactating:L.filter(c=>c.rp.lact).length, menT:Math.round(M.reduce((s,c)=>s+c.rp.T,0)/M.length), menSpermRatio:Math.round(M.reduce((s,c)=>s+c.rp.sc/c.rp.scB,0)/M.length*100)/100,
    children:ch.length, ageRange:ages.length?[Math.min(...ages),Math.max(...ages)].map(x=>Math.round(x*10)/10):[], heightZ:ch.length?ch.map(n=>Math.round(childHAZ(n)*10)/10).slice(0,12):[], pubertal:ch.filter(n=>n.tan>1).length, menarche:ch.filter(n=>n.men).length, arrested:ch.filter(n=>n.arrest).length,
    withDad:ch.filter(n=>n.dad).length, births:(G.repro||{}).births||0, adultsFromChildren:G.citizens.filter(c=>/Came of age/.test((c.mh||[]).join(' '))).length };
};
for(const nf of [true,false]){
  const r=await p.evaluate(([nf,probeS])=>{ const probe=eval('('+probeS+')'); newGame('sandbox',{noField:nf}); enter(); setSpeed(0); const a=probe(); for(let i=0;i<1440*30;i++) step(); const b=probe(); return {a,b}; },[nf,probe.toString()]);
  console.log(nf?'FIELD NEVER ON':'ORDINARY SANDBOX'); console.log(' day 1 ', JSON.stringify(r.a)); console.log(' day 31', JSON.stringify(r.b));
}
// a child's file opens
const ok=await p.evaluate(()=>{ newGame('sandbox',{noField:true}); enter(); const n=G.infants.find(n=>n.alive&&(G.t-n.born)/525960>8); if(!n) return 'no child over 8'; openChild(n.id); return document.getElementById('mbody').innerText.slice(0,300).replace(/\s+/g,' '); });
console.log('child file:', ok); await p.screenshot({path:__OUT+'nofield_child.png'});
console.log('errors', JSON.stringify(errs)); await b.close(); })();
