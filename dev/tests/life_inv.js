// Your things (life mode): the Inventory tab and your room's storage; a seeded starting kit; rations handed out as things you eat when you
// choose (or at once); hunger that answers a meal; spoilage and food poisoning; clothes that keep you warm, get wet, get dirty, are washed
// and changed; soap, toilet paper, pads, bandages used up; an accident soaking your clothes; a load that slows the walk; tokens hidden at
// home; the intimacy counts (G.pInv) kept in step with the things; flatmates helping themselves; Civil Protection stops and flat
// inspections; giving food; the market. Under 18 nothing intimate is shown or owned.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ const out={}, start=(f, inv)=>{ newGame('sandbox'); const c=G.citizens.find(f); G.mode='life'; G.player=c.cid; G.pAct=null; G.pAl={}; G.pT0=G.t; G.pInv=inv||{condom:2}; G.inv=null; G.pInvX=null; CSEL=c.cid; location.hash='#here'; enter(); window.toast=()=>{}; G.pNoStop=true; return c; };
  const until=t=>{ while(G.t<t && !G.over) step(); };
  // the tab and the kit
  let c=start(x=>x.alive&&!x.cp&&x.sex==='F'&&x.age>=22&&x.age<45&&x.job==='factory'&&!x.sick), V=invOf(c);
  out.nav=[...document.querySelectorAll('#nav a')].map(a=>a.textContent).join('|');
  location.hash='#inv'; route(); out.invRows=document.querySelectorAll('#linv .lirow').length; location.hash='#here'; route();
  const kit=V.it.map(i=>i.k+'@'+i.at).sort().join(','); G.inv=null; out.seeded=invOf(c).it.map(i=>i.k+'@'+i.at).sort().join(',')===kit; V=invOf(c);
  out.kit=[V.it.filter(i=>i.at==='worn').length, V.it.some(i=>i.k==='id'&&i.at==='pk'), V.it.some(i=>i.k==='blanket'), V.it.filter(i=>i.k==='condom').reduce((s,i)=>s+invQ(i),0), G.pInv.condom];
  G.pRoom='r'+c.froom; G.pStore=true; refresh(true); out.store=document.querySelectorAll('#lhere .lispot').length; G.pStore=false;
  // rations: handed to you, eaten when you choose
  const day0=Math.floor(G.t/1440)*1440; until(day0+17*60+30); lpGo('terminal'); lpDo('queue'); const ate0=c.ate||0, n0=V.it.filter(i=>INV[i.k].rat).length; until(day0+18*60+50);
  out.ration=[Math.round((c.ate||0)-ate0), V.it.filter(i=>INV[i.k].rat).length-n0, V.it.some(i=>i.k==='water'&&invOnMe(i))];
  c.meal=G.t-600; c.sat=0; c.emo.hunger=invHungerV(c); const h0=c.emo.hunger; invEat(V.it.find(i=>i.k==='pouch'&&invOnMe(i))); out.eat=[Math.round(h0), Math.round(c.emo.hunger), Math.round((c.ate||0)-ate0)];
  // spoilage and poisoning
  const br=invAdd('bread',{},'open'); for(let i=0;i<24*5;i++){ br.sp=(br.sp||0)+Math.pow(2,0)/(INV.bread.keep*24); } out.spoil=invSpoilW(br);
  let fp=0; for(let i=0;i<25&&!fp;i++){ delete c.fp; const x=invAdd('meat',{sp:1.9},'pk'); invEat(x); if(c.fp) fp=1; } out.poison=fp; c.fp={t:G.t-60, until:G.t+600, sev:.6}; invHour(c, msHour()); out.dia=!!(bbOf(c).dia&&bbOf(c).dia.until>G.t); delete c.fp;
  // warmth: dressed, wet, stripped in the cold
  const ins0=invIns(c); for(const i of V.it.filter(i=>i.at==='worn')) i.w=1; out.wet=[invWetOn(c)>.9, invIns(c)<ins0-.3]; for(const i of V.it) i.w=0;
  lpGo('streets'); G.wx.out=-6; const cold0=invCold(c); const jk=V.it.find(i=>i.k==='jacket'&&i.at==='worn'); invOff(jk); out.cold=[cold0.toFixed(2), invCold(c)>cold0+.3, jk.at]; invWear(jk); out.rewear=jk.at==='worn';
  // dirt from a day's wear; washing; changing
  lpGo('flat'); const u=V.it.find(i=>i.k==='under'&&i.at==='worn'); u.d=10; const d0=u.d; for(let i=0;i<24;i++) invHour(c,i); out.dirt=[Math.round(d0), Math.round(u.d)];
  const spare=V.it.find(i=>i.k==='socks'&&i.at==='open'); spare.d=60; const soap0=V.it.filter(i=>i.k==='soap').reduce((s,i)=>s+i.u,0); G.policy.water='open'; lhClothes(c);
  out.wash=[Math.round(spare.d), spare.w, soap0>V.it.filter(i=>i.k==='soap').reduce((s,i)=>s+i.u,0)]; for(let i=0;i<14;i++) invHour(c,i); out.dried=spare.w<.2;
  u.d=80; const other=V.it.find(i=>i.k==='under'&&i.at!=='worn'); other.d=5; other.w=0; invDress(c); out.dress=[other.at, u.at];
  // the toilet: paper is yours
  V.it.filter(i=>i.k==='tp'||i.k==='leaflet').forEach(i=>invDel(i)); invAdd('leaflet',{q:2},'open'); const B=bbOf(c); B.u=300; lhAct('toilet'); twAct('pee'); out.paperOpt=!!document.querySelector('[data-tw="wipe:paper"]'); twAct('wipe:paper'); twAct('leave');
  out.leaflet=V.it.filter(i=>i.k==='leaflet').reduce((s,i)=>s+invQ(i),0); invDel(V.it.find(i=>i.k==='leaflet')); B.u=300; lhAct('toilet'); twAct('pee'); out.noPaper=!document.querySelector('[data-tw="wipe:paper"]'); twAct('leave');
  // a period: a pad used; a wound: a bandage used; an accident soaks the underwear
  V.it.filter(i=>i.k==='pad'||i.k==='cloth').forEach(i=>invDel(i)); invAdd('pad',{q:3},'open'); c.rp.mens={t:G.t-60, days:5, tot:40, plan:[10,10,8,6,6], log:[], prod:'rationed CWU pads', pg:0}; lhPad(c); out.pad=V.it.filter(i=>i.k==='pad').reduce((s,i)=>s+invQ(i),0); c.rp.mens=null;
  addInjury(c,'laceration','larm',.2,'test','work'); invAdd('band',{q:2},'open'); const bn=()=>V.it.filter(i=>i.k==='band').reduce((s,i)=>s+invQ(i),0), b0=bn(); lhWound(c); out.band=b0-bn();
  const uw=V.it.find(i=>i.k==='under'&&i.at==='worn'); uw.d=0; bbAccident(c,'urine',300,'full'); out.soiled=[uw.d, uw.w>.5];
  // a load slows the walk
  const v0=lpPace(c); for(let i=0;i<5;i++) invAdd('melon',{},'pk'); out.load=[invLoad()>12, lpPace(c)<v0*.95]; V.it.filter(i=>i.k==='melon').forEach(i=>invDel(i));
  // tokens put by at home; the intimacy counts follow the things, and only what is in reach
  c.ag.tok=6; c.ag.tok-=3; invAdd('tok',{q:3},'mat'); invSync(); const cn0=G.pInv.condom; G.pInv.condom=Math.max(0,cn0-1); invSync(); out.condom=[cn0, V.it.filter(i=>i.k==='condom').reduce((s,i)=>s+invQ(i),0)];
  G.pInv.lube=(G.pInv.lube||0)+3; invSync(); out.lube=V.it.some(i=>i.k==='lube'); lpGo('streets'); out.away=[G.pInv.condom, G.pInv.lube]; lpGo('flat');
  // flatmates help themselves from the kitchen shelf when they are hungry
  const U=lhUnit(c); for(const x of lhPeople(U)) if(!isPlayer(x)){ x.i3=300; x.emo.hunger=95; x.traits.conformity=.1; x.traits.empathy=.1; x.ag.act='home'; G.fl[x.cid]={rm:'kit',d:'in the kitchen',k:'kit',until:G.t+5000}; }
  const fds=[]; for(let i=0;i<6;i++) fds.push(invAdd('bread',{},'kit')); let gone=0; for(let i=0;i<200&&!gone;i++){ invTheft(c, 12); gone=fds.filter(f=>!V.it.includes(f)).length; } out.theft=gone;
  invNotice(c); out.noticed=(G.pFeed||[]).slice(-6).some(e=>/is gone/.test(e.x)); V.it.filter(i=>i.k==='bread').forEach(i=>invDel(i));
  // giving food
  const fm=lhPeople(U).find(x=>!isPlayer(x)); G.fl[fm.cid]={rm:G.pRoom,d:'resting',k:'rest',until:G.t+500}; const fa=fm.ate||0, aff0=lhAff(fm,c); invGive(invAdd('bar',{kc:400},'pk'), fm); out.give=[Math.round((fm.ate||0)-fa), lhAff(fm,c)>aff0];
  // the market
  c.ag.tok=40; G.bm=80; const k0=V.it.length; for(let i=0;i<40;i++) invTrade(c); out.market=V.it.length>k0;
  // Civil Protection: a stop with a leaflet in your pocket; an inspection with one on your shelf
  invAdd('lambda',{q:1},'pk'); invStop(c,'the scanner gate'); out.stop=[!!c.det, !V.it.some(i=>i.k==='lambda'&&i.at==='pk'), (G.pEv||[]).length>0]; release(c); step();
  G.pLoc='flat'; invAdd('lambda',{q:1},'open'); invInspect(c); out.inspHome=!!c.det; release(c); step();
  lpGo('streets'); invAdd('knife',{},'open'); invAdd('lambda',{q:1},'open'); invInspect(c); out.inspAway=[!!G.pHunt, V.pend.some(e=>e.k==='insp')];
  // a citizen under 18: nothing intimate is owned or shown
  const m=start(x=>x.alive&&!x.cp&&x.age>=20&&x.age<30); m.age=16; G.inv=null; G.pInvX=null; G.pInv={condom:3,lube:3,toy:1}; const Vm=invOf(m); out.minor=[Vm.it.some(i=>INV[i.k].ad), G.pInv.condom||0, G.pInv.toy||0];
  location.hash='#inv'; route(); out.minorShown=/Condom|Lubricant|Toy|Moonshine/.test(document.querySelector('#linv').textContent);
  return out; });
console.log(JSON.stringify(r));
const ok=/City\|You\|Inventory\|People$/.test(r.nav)&&r.invRows>=8&&r.seeded&&r.kit[0]>=6&&r.kit[1]&&r.kit[2]&&r.kit[3]===2&&r.kit[4]===2&&r.store===5
  &&r.ration[0]===0&&r.ration[1]>=2&&r.ration[2]&&r.eat[0]>40&&r.eat[1]<r.eat[0]-25&&r.eat[2]>200&&/mould/.test(r.spoil)&&r.poison&&r.dia
  &&r.wet[0]&&r.wet[1]&&+r.cold[0]>0&&r.cold[1]&&r.cold[2]!=='worn'&&r.rewear&&r.dirt[1]>r.dirt[0]+15&&r.wash[0]<30&&r.wash[1]===1&&r.wash[2]&&r.dried&&r.dress[0]==='worn'&&r.dress[1]==='open'
  &&r.paperOpt&&r.leaflet===1&&r.noPaper&&r.pad===2&&r.band===1&&r.soiled[0]===100&&r.soiled[1]&&r.load[0]&&r.load[1]&&r.condom[1]===r.condom[0]-1&&r.lube&&r.away[0]===0&&r.away[1]===3
  &&r.theft>=1&&r.noticed&&r.give[0]===400&&r.give[1]&&r.market&&r.stop[0]&&r.stop[1]&&r.stop[2]&&r.inspHome&&r.inspAway[0]&&r.inspAway[1]&&!r.minor[0]&&r.minor[1]===0&&r.minor[2]===0&&!r.minorShown&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
