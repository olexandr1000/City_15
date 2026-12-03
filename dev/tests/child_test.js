const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html'), __OUT=require('path').resolve(__dirname,'../out')+'/'; require('fs').mkdirSync(__OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}, deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));
await p.goto(__PAGE);if(process.argv.includes('nofield')) await p.check('#nofield'); await p.click('#begin');
const out=await p.evaluate(()=>{ setSpeed(0); const m=free().find(c=>c.sex==='F'&&c.age>20&&c.age<35), d=free().find(c=>c.sex==='M'&&c.age>20&&c.age<40);
  const T0=G.t, res=[];
  const run=(label, sex, Nf, field, ga, opts={})=>{ G.t=T0; G.fieldLvl=field; const n={id:G.seq++, cid:genCid(), name:'Test '+label, sex, mom:m.cid, dad:d.cid, born:G.t, ga, bw:ga<37?1900:3300, w:ga<37?1900:3300, alive:true, feed:'breast', hie:0, rds:0, rh:0, syph:false, sepsis:0, jaund:0, cold:0, diar:0, hx:[]};
    if(opts.vd!==undefined){ m.nut.vitd=opts.vd; }
    const snaps={}; for(let dd=0; dd<=6574; dd++){ G.t=T0+dd*1440; childGrow(n, dd, typeof Nf==="function"?Nf(dd):Nf, m); if(n.diar) n.diar=Math.max(0,n.diar-.05); if(dd===900) n.rk900=n.rick; if([365,730,1826,3652,5113,6574].includes(dd)) snaps[dd]=`${(n.len).toFixed(0)}cm ${(n.w/1000).toFixed(1)}kg HAZ ${childHAZ(n).toFixed(1)} WHZ ${childWHZ(n).toFixed(1)} T${n.tan}`; }
    res.push(label+' ['+sex+'] '+JSON.stringify(snaps)+' ms:'+JSON.stringify(n.ms)+' rick@2.5y:'+(n.rk900||0).toFixed(2)+' men:'+(n.men?(n.men/365.25).toFixed(1):'-'));
    return n; };
  run('well fed, field full','M',1,.93,39); run('well fed, field off','M',1,0,39); run('well fed, field off','F',1,0,39);
  run('hungry from 6 mo (N .6)','F',dd=>dd<183?1:.6,.93,39); run('premature 32wk','M',1,0,32); const r=run('no vitamin D, N .8','M',.8,0,39,{vd:10});
  G.t=T0; G.fieldLvl=.93;
  // a real child in the city: register, grow to 18 via childGrow then make a citizen
  const n={id:G.seq++, cid:genCid(), name:'Mila '+m.name.split(' ').pop(), sex:'F', mom:m.cid, dad:d.cid, born:G.t-200*1440, ga:39, bw:3100, w:6500, alive:true, feed:'breast', hie:0, rds:0, rh:0, syph:false, sepsis:0, jaund:0, cold:0, diar:0, hx:[]};
  G.infants.push(n); for(let dd=200; dd<1300; dd++){ G.t=T0+(dd-200)*1440; childGrow(n, dd, .75, m); }
  const k=G.infants.length; const pop0=G.citizens.length; const big={...n, id:G.seq++, cid:genCid(), name:'Adult Test', born:G.t-18.1*365.25*1440, len:158, w:48000}; G.infants.push(big); childInit(big); childToCitizen(big); const c=G.citizens[G.citizens.length-1];
  res.push(`citizen made: ${G.citizens.length-pop0} ${c.name} ${c.sex} age ${c.age} h ${c.h} w ${c.w} rel ${JSON.stringify(c.rel)} mother rel ${JSON.stringify(m.rel.slice(-1))} hist ${c.mh.map(h=>h.x).join('|')}`);
  window.__child=n.id; return res; });
console.log(out.join('\n'));
await p.evaluate(()=>openChild(window.__child)); await p.waitForTimeout(500); await p.screenshot({path:__OUT+'child_modal.png'});
console.log('errors', errs.filter(e=>!/hidden/.test(e)).slice(0,3)); await b.close();})();
