// exports one adult woman's vulva parameters from the simulation (adults only, as in the sim)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate((pick)=>{ const L=G.citizens.filter(x=>x.alive&&!x.cp&&isF(x)&&x.age>=24&&x.age<40&&x.rp&&!excised(x)); const c=L[pick%L.length]; if(c.age<18) return null;
  const v=vulvaGenes(c), Lk=lookOf(c); return {cid:c.cid, age:c.age, name:c.name, bmi:+bmi(c).toFixed(1), fat:+fatPct(c).toFixed(1), parity:c.rp.p||0, v:JSON.parse(JSON.stringify(v)), skin:Lk.skin, skinHex:SKIN[Math.min(SKIN.length-1, Math.round(Lk.skin||0))], lookKeys:Object.keys(Lk), hair:Lk.hair, hairC:Lk.hairC||Lk.hc||null, hue:VV_HUE[v.hue], pig:VV_PIG[v.hue], an:AN_HUE, fs:(F=>({ar:F.ar, wet:F.wet}))(fluidState(c)), dis:(vgOf(c)||{}).dis||null, msk:{own:MSK.own, cream:MSK.cream}}; }, +(process.argv[2]||3));
console.log(JSON.stringify(r)); require('fs').writeFileSync(process.argv[3]||'/dev/stdout', JSON.stringify(r,null,1)); await b.close(); })();
