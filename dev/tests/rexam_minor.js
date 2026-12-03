// the reproductive file's diagnostic examination (button and tab) is adults only: ages 16/17 must show neither, 30 both
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
try { const r=await p.evaluate(()=>{ setSpeed(0); const out=[]; for(const [a,sx] of [[16,'F'],[17,'M'],[30,'F']]){ const c=G.citizens.find(c=>c.alive&&!c.gone&&c.rp&&c.sex===sx&&!c.cp&&c.age>25); if(!c){ out.push('none '+sx); continue; } const a0=c.age; c.age=a; CSEL=c.cid; CTAB='repro'; VIEW='citizens'; RENDER.citizens(true); const btn=!!document.querySelector('[data-rexam]'); RSUB={cid:c.cid,v:'exam'}; drawDossier(); const t=document.getElementById('dossier').innerText; out.push(a+sx+' button:'+btn+' exam:'+(/Focused examination/i.test(t))); RSUB={cid:null,v:'overview'}; c.age=a0; } return out.join(' | '); });
console.log(r); } catch(e){ console.log('ERR', e.message.slice(0,300)); }
console.log('errors', JSON.stringify(errs)); await b.close(); })();
