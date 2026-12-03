// pubic shaving and trimming as a simulation: who grooms, with what, how it turns out, partners' wishes and consent, regrowth.
// 40 days in an ordinary sandbox city, then a forced dull-blade shave drawn on a phone.
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0); const L=()=>G.citizens.filter(c=>c.alive&&!c.cp&&c.age>=18); for(const c of L()) ghHair(c);
  const ideal={}; for(const c of L()){ const k=groomPref(c).ideal; ideal[k]=(ideal[k]||0)+1; }
  const tools={}; for(const c of G.citizens.filter(c=>c.alive&&c.age>=18)){ const t=groomTools(c); const k=(t.cut?t.cut.k:'none')+(t.sc?'+scissors':''); tools[k]=(tools[k]||0)+1; }
  for(let i=0;i<1440*40;i++) step();
  const hx=[]; for(const c of G.citizens) for(const e of ((c.gh||{}).hx||[])) hx.push(e.x);
  const cnt=re=>hx.filter(x=>re.test(x)).length;
  const now={}; for(const c of L()){ const k=groomNow(c).k; now[k]=(now[k]||0)+1; }
  const shaves=hx.filter(x=>/^Shaved/.test(x));
  return {ideal, tools, now, events:hx.length, shaves:shaves.length, trims:cnt(/^Trimmed/), noBlade:cnt(/nothing sharp/), traded:cnt(/Traded/), asked:cnt(/asked/), agreed:cnt(/agreed\.$/), refused:cnt(/said no/), withdrawn:cnt(/would not do it/), lice:cnt(/crab lice/),
    smooth:cnt(/close and smooth/), fair:cnt(/a fair shave/), rough:cnt(/rough stubble/), missed:cnt(/missed/), nicked:cnt(/nick/), deep:cnt(/one deep/), burn:cnt(/razor burn/), dry:cnt(/, dry:/),
    styles:(()=>{const o={}; for(const c of L()){ const g=c.gh||{}; if(g.lk){ o[g.sty]=(o[g.sty]||0)+1; } } return o;})(), prefs:(()=>{const o={}; for(const c of L()){ const k=groomPref(c).ideal; o[k]=(o[k]||0)+1; } return o;})(), sw:L().filter(c=>c.sw).map(c=>(c.gh&&c.gh.lk?c.gh.sty:'none')+(c.gone?'(canal)':'')).join(','), knife:cnt(/kitchen knife/), gaveUp:cnt(/left unshaved/), work:cnt(/for work/), hbvRazor:G.citizens.filter(c=>c.rp&&c.rp.dx.hbv&&c.rp.dx.hbv.site==='shared razor').length, samples:shaves.slice(0,6), texts:L().filter(c=>c.gh&&c.gh.lk).slice(0,4).map(c=>groomText(c)), minors:G.citizens.filter(c=>c.age<18&&c.gh&&c.gh.hx&&c.gh.hx.length).length};
});
console.log(JSON.stringify(r,null,1).slice(0,4000));
// a dull, borrowed-blade dry shave on one woman and one man, drawn the day after and four days on
const ids=await p.evaluate(()=>{ const out=[]; for(const sx of ['F','M']){ const c=G.citizens.find(c=>c.alive&&!c.gone&&!c.cp&&c.sex===sx&&c.age>=25&&c.age<45&&!excised(c)); const g=ghOf(c); ghHair(c); g.L=.6; G.policy.water='restricted';
  groomShave(c,g,groomPref(c),hairGenes(c),{k:'razor',e:.15,rust:.4,own:false,from:null},.6,11); if(!g.nk.length) g.nk.push({t:G.t,u:.3,v:.4,d:.5,inf:1}); if(!g.pat.length) g.pat.push({u:-.4,v:.7,r:.12,L:.6}); out.push(c.cid); } return out; });
const sty=await p.evaluate(()=>{ const out=[]; const pickC=(sx,n)=>G.citizens.filter(c=>c.alive&&!c.gone&&!c.cp&&c.sex===sx&&c.age>=22&&c.age<45&&!excised(c))[n];
  for(const [sx,n,st,tool] of [['F',3,'strip',{k:'issue',e:.9,rust:0,own:true}],['F',4,'triangle',{k:'razor',e:.5,rust:.1,own:true}],['M',3,'manscape',{k:'issue',e:.9,rust:0,own:true}],['F',5,'bare',{k:'knife',e:.12,rust:.2,own:true}]]){ const c=pickC(sx,n); const g=ghOf(c); ghHair(c); g.L=1; g.Lk=1; g.pat=[]; groomShave(c,g,groomPref(c),hairGenes(c),tool,.2,4,st); out.push([c.cid,st]); } return out; });
for(const [cid,st] of sty){ await p.evaluate(cid=>{ CSEL=cid; CTAB='repro'; VIEW='citizens'; RENDER.citizens(true); const c=byCid(cid); RVIEW=isF(c)?'vulva':'ext'; VVZ=false; RENDER.citizens(true); const b=document.querySelector(`[data-gyv="${RVIEW}"]`); if(b) b.click(); },cid);
  await p.waitForTimeout(4500); const el=await p.$('.gyp:not([hidden]) svg'); if(el) await el.screenshot({path:__OUT+`style_${st}.png`}); console.log('style', st, cid, await p.evaluate(cid=>groomText(byCid(cid)),cid)); }
for(const [k,days] of [['d1',1],['d4',3]]){ await p.evaluate(d=>{ for(let i=0;i<1440*d;i++) step(); },days);
  for(const cid of ids){ await p.evaluate(cid=>{ CSEL=cid; CTAB='repro'; VIEW='citizens'; RENDER.citizens(true); const c=byCid(cid); RVIEW=isF(c)?'vulva':'ext'; VVZ=true; RENDER.citizens(true); const b=document.querySelector(`[data-gyv="${RVIEW}"]`); if(b) b.click(); },cid);
    await p.waitForTimeout(4500); const el=await p.$('.gyp:not([hidden]) svg'); if(el) await el.screenshot({path:__OUT+`groom_${k}_${cid}.png`}); console.log(k, cid, await p.evaluate(cid=>groomText(byCid(cid)),cid)); } }
console.log('errors', JSON.stringify(errs)); await b.close(); })();
