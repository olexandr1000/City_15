// The life-mode window: the three-step start (where, how, begin) with a summary, "Like last time" remembering place, position, clothes and
// lubricant, room sound starting on a tap and stopping when the window closes (and the life-mode look removed with it), and in live
// mode an interruption that takes the screen with nine seconds to choose, after which the moment decides.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../overwatch.html')); await p.selectOption('#diff','sandbox'); await p.click('#begin'); await p.waitForTimeout(300);
const r=await p.evaluate(async()=>{ newGame('sandbox'); const c=G.citizens.find(x=>x.alive&&!x.cp&&x.sex==='M'&&x.age>=22&&x.age<40&&!excised(x)); G.mode='life'; G.player=c.cid; CSEL=c.cid; if(!c.ag) initAgent(c); c.ag.act='home'; const out={};
  const clk=s=>{ const e=document.querySelector(s); if(e) e.click(); return !!e; };
  MS=null; msStart(); out.step1=MS.step; clk('[data-ms="step"][data-v="2"]'); out.step2=MS.step; clk('[data-ms="set"][data-k="pos"][data-v="side"]'); clk('[data-ms="step"][data-v="3"]'); out.step3=MS.step; out.sum=/On your side/.test(document.querySelector('.lusum').textContent);
  clk('[data-ms="begin"]'); out.saved=JSON.stringify(c.rp.msLast); clk('[data-ms="amb"]'); out.amb=!!LUA.ctx; clk('[data-ms="stop"]'); clk('[data-ms="end"]'); clk('[data-ms="close"]'); out.ambStopped=!LUA.ctx; out.lifeuiGone=!document.querySelector('.sheet').classList.contains('lifeui');
  MS=null; msStart(); out.lastBtn=clk('[data-ms="last"]'); out.lastStep=MS.step; out.lastPos=MS.pos;
  // live mode: an interruption has nine seconds, then the moment decides
  clk('[data-ms="begin"]'); MS.keep=2; msEv("steps","Footsteps.",[["stop","Stop"],["cover","Cover up and wait"],["keep","Keep going, quietly"]],G.citizens[3]); out.timer=!!MS.evT && !!MS.evAt; msRender(); out.overlay=!!document.querySelector('.lutake .lutime');
  await new Promise(res=>setTimeout(res, 9600)); out.decided=!MS.ev && MS.log.some(x=>/moment decides/.test(x)); MS=null; closeModal();
  return out; });
console.log(JSON.stringify(r));
const ok=r.step1===1&&r.step2===2&&r.step3===3&&r.sum&&/side/.test(r.saved)&&r.amb&&r.ambStopped&&r.lifeuiGone&&r.lastBtn&&r.lastStep===3&&r.lastPos==='side'&&r.timer&&r.overlay&&r.decided&&!errs.length;
console.log('errors',JSON.stringify(errs.slice(0,3)),ok?'OK':'FAIL'); await b.close(); process.exitCode=ok?0:1; })();
