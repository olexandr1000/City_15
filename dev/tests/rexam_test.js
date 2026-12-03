const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE);await p.click('#begin');
console.log('nav has case trainer', await p.locator('nav a[href="#cases"]').count());
const ids=await p.evaluate(()=>{ setSpeed(0);
  const W=free().filter(c=>c.sex==='F'&&c.rp&&c.age<38), w=W[0], w2=W[1];
  Object.assign(w.rp,{cycling:true,anov:false,cd:2,fol:14,len:28,bleed:5,preg:null}); w.rp.dx={fibroids:{sev:.6,since:G.t},gon:{sev:.4,since:G.t,days:6}};
  w2.rp.dx={}; w2.rp.preg={t0:G.t-238*1440,d:238,n:1,fw:fwExp(36),fetal:true,fhr:145,comp:{pe:.6},known:true,want:.5,anc:0};
  const m=free().find(c=>c.sex==='M'&&c.rp); m.rp.dx={varicocele:{sev:.6,since:G.t},syph:{sev:.3,since:G.t,days:20}};
  return [w.cid,w2.cid,m.cid]; });
const shots=['rx_period','rx_preg','rx_male'];
for(let n=0;n<3;n++){
  await p.evaluate(id=>{ CSEL=id; CTAB='repro'; RSUB={cid:null,v:'overview'}; location.hash='#citizens'; drawDossier(); }, ids[n]); await p.waitForTimeout(700);
  console.log(shots[n], 'pre-inspection rows', await p.locator('#dossier .cond').first().locator('> div').count());
  await p.locator('#dossier .cond').first().scrollIntoViewIfNeeded(); await p.screenshot({path:shots[n]+'_pre.png'});
  await p.click('#dossier [data-rexam]'); await p.waitForTimeout(300);
  await p.click('#dossier [data-rall]'); await p.waitForTimeout(400);
  await p.evaluate(()=>setSpeed(1)); await p.waitForTimeout(1500); await p.evaluate(()=>setSpeed(0));
  console.log(' results shown', await p.locator('#dossier .ctres').count(), 'impression rows', await p.evaluate(()=>[...document.querySelectorAll('#dossier .lbl')].find(l=>/impression/i.test(l.textContent)).nextElementSibling.children.length));
  await p.screenshot({path:shots[n]+'_exam.png', fullPage:true});
  await p.click('#dossier [data-rback]'); await p.waitForTimeout(200);
  console.log(' back to overview', await p.locator('#dossier [data-rexam]').count());
}
console.log('errors',errs.slice(0,5)); await b.close();})();
