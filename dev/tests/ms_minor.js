// What a session leaves on the skin (gh.msr) is never read, drawn or described for anyone under 18: a record copied onto a minor gives
// nothing from msResAt / msResPen / msResMS / msResText, nothing in ghText, no penis film in andShow, no session fluid in the vulva view.
// The same record on an adult does show, so the check means something.
const __PAGE='file://'+require('path').resolve(__dirname,'../../overwatch.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(__PAGE); await p.selectOption('#diff','sandbox'); await p.click('#begin');
const r=await p.evaluate(()=>{ setSpeed(0);
  const rec = f => ({t:G.t, f, sc:{u:1, v:1}, cov:0, wq:0,
    P:[{u:0, v:f ? 1.05 : -1.5, k:f ? "cream" : "semen", w:.3, nv:.03, w0:.3, A:2, el:1, ang:0, sh:"glob", id:1, sd:5, at:G.t}, {u:.3, v:.4, k:"lube", w:.2, nv:.05, w0:.2, A:6, el:1.4, ang:45, sh:"film", id:2, sd:9, at:G.t}],
    R:[], pf:f ? null : {sG:.8, A:Array(12).fill(10), unc:1, f:{pre:Array(12).fill(.02)}, hs:Array(12).fill(3), cov:0, at:G.t}});
  const look = c => { const ad = c.age >= 18; const gvOf = () => { try { return isF(c) ? gynVulva(c, {close:true}).length : 0; } catch(e){ return -1; } }, keep = c.gh.msr, g1 = gvOf(); c.gh.msr = null; const g0 = gvOf(); c.gh.msr = keep;
    let sh = null; try { sh = !isF(c) ? andShow(c) : null; } catch(e){ sh = {err:e.message}; }
    return {age:c.age, at:!!msResAt(c), pen:!!msResPen(c), ms:!!msResMS(c), txt:msResText(c).length, gh:/masturbation/.test(ghText(c)), pf:!!(sh && sh.N && sh.N.pf), gvFluid:g1 !== g0 }; };
  const out = [];
  for(const f of [true, false]){ const ppl = G.citizens.filter(c => c.alive && !c.gone && isF(c) === f && c.rp && !excised(c)).slice(0, 2);
    const [a, m] = ppl; a.age = Math.max(a.age, 25); m.age = 16;
    for(const c of [a, m]){ ghOf(c); c.gh.w = G.t - 600; c.gh.msr = rec(f); out.push({f, ...look(c)}); } }
  return out; });
const adults = r.filter(x => x.age >= 18), minors = r.filter(x => x.age < 18);
const okA = adults.every(x => x.at && x.txt > 0 && x.gh) && adults.some(x => x.f && x.gvFluid) && adults.some(x => !x.f && x.pen && x.pf);
const okM = minors.every(x => !x.at && !x.pen && !x.ms && x.txt === 0 && !x.gh && !x.pf && !x.gvFluid);
console.log(JSON.stringify(r)); console.log('adults show', okA, 'minors gated', okM, 'errors', errs.slice(0, 3)); await b.close(); process.exitCode = okA && okM && !errs.length ? 0 : 1; })();
