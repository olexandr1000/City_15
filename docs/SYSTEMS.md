# Systems reference

Each system: what it models, its entry points, the state it keeps, when it runs, and what to watch for when changing it.

Line numbers are approximate; `docs/FUNCTIONS.md` has current ones. Runtime order (what runs per minute, hour and day) is in `docs/ARCHITECTURE.md` §2. Notation: `c` is a citizen, `R = c.rp` (reproductive state), `A = andOf(c)` (the male organ state), `G` is the game.

---

## A. The person

### A1. Helpers (about line 477)
- **DOM and text:** `$`, `$$`, `esc`.
- **Maths and randomness:** `clamp`, `rnd(a,b)` (inclusive integer), `pick`, `chance(p)`, `gauss(m,s)`, `wpick({k:w})`, `shuffle`.
- **Formatting:** `pad`, `fmtT`, `fmtDur`, `n0`/`n1`/`r1`/`rd2`/`rd3`, `F1`.
- **US display units:** `lbs`, `ftIn`, `degF`, `flOz`, `lbOz`, `mgdl`.
- **Seeded randomness:** `seeded(n)`.
- **Logs and diagnoses:**
  - `hist(c,x)` writes `c.mh` (cap 30); `rhx(c,x)` writes `R.hx` (cap 40) and also calls `hist`.
  - `journal(c,text,force)` writes `c.journal` (cap 12, at most once every 2 days unless forced).
  - `setDx(c,k,sev)` sets `c.dx[k]` (key must be in `DX`); `rset(c,k,sev,quiet)` sets `R.dx[k]` (key must be in `RDX`).

### A2. Metabolism and body composition (about lines 604 and 1308)
- **Energy:**
  - `bmr` uses Mifflin-St Jeor.
  - `tdee(c)` is BMR × an activity factor (job, detention, bedbound, aided). It is adjusted for adaptive thermogenesis, implants, indoor cold, pregnancy and lactation (`reproKcal`), and the food the person gives their children (`c._kidK`).
  - `waterNeed(c)` gives daily water.
- **`updateBody(c,intake,need)`** (daily) partitions gains and losses into fat (9400 kcal/kg) and lean (1800 kcal/kg), Forbes-style. 85% of a loss comes from lean once fat is near the essential level.
- **`updateOrgans(c)`** (daily) moves each of the 11 organs (`c.org`, 0-100) toward a target. The targets come from age, starvation, hydration, nutrients, fever, injuries, sleep, cold and fear.
- **`calcHealth(c)`** = 0.7 × weighted organ mean + 0.3 × min(heart, brain, lungs, kidneys), minus pain, injury and sickness. The result is `c.health`.

### A3. Trauma (about lines 662-769 and 956-1305)
- **Injuries** live in `c.inj[]`: `{id, k, part, sev 0-1, heal, inf, bleed, site, cause, tx{clean,close,splint,surg,abx,amp,...}, open, mangled, gang, osteo, tq...}`.
- **Tables:**
  - `INJ`: injury kinds.
  - `MECH`: weighted kinds per mechanism.
  - `DISAB`: disability penalties.
  - `PROC`: CMU procedures and their costs.
- **`injure(c, amt, kind, cause, cat)`** is the general entry point, with more than 30 callers. It splits the damage into 1-3 injuries.
- **`addInjury`** adds one injury and its cascades:
  - skull → TBI; rib → pneumothorax; spine; torso penetration → internal bleeding; amputation → `loseLimb`;
  - organ hits, disability, and `reproTrauma` in pregnancy;
  - it compacts `c.inj` past 30 entries, moving scars to `c.scars`.
- **Daily:**
  - `healParts`.
  - `injuryDaily` (from `dailyHealth`): infection, osteomyelitis, gangrene, tetanus, sepsis.
  - `accidentsDaily`: job accidents and frostbite.
  - `fightsDaily` → `fight`: grudges in `c.grudge` decay by ×.95 a day.
- **Hourly, `bleedHourly`:**
  - Tourniquets come from CP, guards, a first-aid bystander, or a neighbour's belt.
  - `bloodVol` falls with bleeding: below 70 the person goes into shock and a collapse incident is raised; below 22 they die.
- **Care:**
  - `injuryNeeds`, `applyProc`, `cmuTrauma(points)` (daily triage by `G.policy.triage`), `emergencyCare`, `firstAid`, `helixTreat` (officers).
  - Surgeons = CMU staff / 2, plus an idle HELIX unit. They share `G.today.surgUsed` with deliveries.
- **Deaths:** `injuryDeaths`.

### A4. Limb loss and mobility (about line 770)
- **Limbs:** four amputation levels per limb (`AMP`). `loseLimb` removes the limb's mass and has a 55% chance of phantom pain.
- **Aids:** `c.aids[]` = `{k: crutch|chair|leg|hook, q, wear, src}`.
- **`mobState(c)`** returns walking, aided, housebound or bedbound. It accounts for legs, aids, the floor the person lives on, and whether anyone can carry them. `refreshMob` writes `c.mob`.
- **`mobilityDaily`:**
  - Carers (`findCarer`: kin first, then empathetic neighbours) gain fatigue.
  - Bedbound people lose muscle and bone and get pressure sores.
  - Aids wear out; improvised aids appear.
- **Issuing and visits:** `issueAidsDaily` follows `policy.aids`; `homeVisits`.
- **`disabFx(c)`** returns `{work, mob, cog, pain, acc}`.

### A5. Deep health (about lines 1337-1412 and 3536-3697)
- **Tables:**
  - `NUTR`: nutrient depletion rates.
  - `FORMS`: ration formulations.
  - `HEAT`: indoor temperature.
  - `CHRONIC`: t1d, t2d, htn, asthma, epilepsy, copd, cad, each with medication every `per` days.
  - `DX`: physical and psychiatric diagnoses.
- **Daily nutrition:**
  - `updateNutrients`: reserves in `c.nut` from the ration form, supplements and other food. Iron losses come from periods, bleeding and pregnancy.
  - `refeedCheck`: low phosphate when intake jumps after starvation.
- **`dailyHealth(c)`** runs, in order:
  1. genital hygiene (`ghDay`) and general hygiene;
  2. cold;
  3. deficiency diagnoses: scurvy, beriberi, Wernicke, pellagra, anaemia, osteomalacia, marasmus, kwashiorkor;
  4. fevers (typhus and leptospirosis via `c.xinf`), retained foreign bodies, injuries;
  5. sepsis;
  6. `chronicDay`: missed doses lead to DKA, seizures, MI and stroke;
  7. `reproDaily`, `bodyDaily`.
- **Deaths:** `healthDeaths`.
- **Weather:** `updateWeather` sets `G.wx` (outdoor temperature is seasonal).

### A6. The body over time (about lines 1413-1707)
- **`bodyX(c)` → `c.bx`:**
  - muscle by region (from job load), limb wasting, cortisol;
  - visceral or gynoid fat pattern, biological-age wear, height loss, kyphosis, scoliosis;
  - sun exposure, trench foot, chilblains, tinea, alopecia, lice and scabies;
  - nail lines, days at each job, self-harm count;
  - outdoor and wet hours, accumulated hourly.
  - Note: `c.bx.wh` (wet hours) is not `c.wh` (weight history).
- **`bodyDaily`** adapts the body. It covers type 2 diabetes from visceral fat, vertebral fractures, tanning, nail signs, diabetic feet, scalp hair loss (androgens), self-harm (14+), frailty and hip fractures.
- **`bodyCityDaily`:** birthdays (`c.bdoy`), scabies and lice spreading through blocks, cells and camps, and delousing.
- **Helpers used when rendering:** `gripKg`, `frailty` (Fried), `bioAge`/`visAge`, `fluidOf` (oedema), `bodyPose(c, M)` (posture, gestures, tremor), `bruiseC` (bruise colour by age).

### A7. Hourly physiology and the bedside monitor (about lines 3218-3535 and 12673)
- **`physAll()`** (hourly) runs `physHourly(c, quiet)` on everyone; canal people run quiet.
- **`c.ph`:**
  - circulation: `hr`, `sys`/`dia`/`map`, `sv`, `co`, `svr`;
  - breathing and gases: `rr`, `spo2`, `pao2`, `co2`;
  - temperature;
  - metabolism: glucose, glycogen, insulin, ketones, lactate;
  - acid-base, electrolytes and kidneys: pH, HCO₃, K, Na, creatinine, GFR, urine output;
  - GCS, Hb, AF, ischaemia;
  - perfusion and damage maps;
  - a 48-hour trend and timers.
- **How it is solved:**
  - Blood volume → sympathetic drive.
  - The baroreflex is solved by bisection to a target MAP.
  - Organ perfusion.
  - Ventilation → CO₂ → oxygenation → lactate.
  - Thermoregulation, glucose control, kidneys and electrolytes.
  - Accumulated organ damage caps `c.org`.
- **`physEvents`:** AF, stroke (hemiparesis), MI, seizures, and VF/PEA arrest (`phArrest`). Survival depends on witnesses, CPR and HELIX.
- **Resuscitation:** `resus` and `cmuResus`.
- **The monitor:** canvas `.bmon`, driven by `monLoop` via `requestAnimationFrame` (not game time).
  - The ECG reflects AF, potassium (T waves), hypothermic J waves, and ST elevation within 2 days of an MI.
  - Pleth and capnograph traces; numbers update every second in `[data-mon]`.

### A8. Genital and anal hygiene (about line 3561)
- **State:** `c.gh` holds build-up of smegma, discharge, urine, sweat, blood and faeces; irritation; crab lice; boils; grooming (cut, burn, nicks, ingrowns).
- **`ghDay`** (12+, the first step of `dailyHealth`):
  - Washing depends on water policy, detention or camp.
  - It also applies congenital anomalies once (MRKH, CAIS, Turner, imperforate hymen, septum), lichen sclerosus and molluscum.
- **Grooming and text:** `ghText` writes the hygiene exam text. Shaving and trimming are their own system (A8a).

### A8a. Pubic shaving and trimming (the `// ---- pubic hair: shaving and trimming, simulated ----` section)
- **State on `c.gh`:** `L` (length of the groomed area, 0 = skin to 1 = full), `lk` (last groom: "shave", "trim" or null), `cut` (time), `close` (stubble left), `ev` (unevenness), `pat[]` (missed patches `{u, v, r, L}`), `nk[]` (nicks `{t, u, v, d, inf}`), `burn/burnS/burnD`, `fol` (folliculitis `{t, s, d}`), `scr` (last scratching), `ing[]` (ingrown hairs, now with `u, v`), `nS` (shaves done), `bad` (bad shaves), `want` (`{k, by}`: by a partner's CID, or "lice"), `ask` (last partner request and the answer), `hx[]` (history, 12), `gp` (`groomPref`: ideal, fuss, sens, rg = days to full regrowth, hand), `tools` (`groomTools`: `cut` = `{k: issue|razor|blade|straight|shard, e (edge), rust}`, `sc` = scissors). Positions are `(u, v)`: u across the hair (-1..1), v from the top of the mons (0) to the perineum (1).
- **Styles:** `GSTY` maps a style to a zone per position: `natural`, `trim`, `bikini` (sides shaved), `triangle`, `strip` (landing strip), `stamp` (small patch), `bare`, `manscape` (men: trim above, shave scrotum and shaft base). `g.sty` is the style of the last groom, `g.Lk` the length of its kept/trimmed zones (`g.L` is the bare zones). `gp.ideal` is the person's own style (from `vulvaGenes`/`maleVV` groom plus `gp.vain`), `gp.work` the style a sex worker keeps for work (`g.want = {k, by:"work"}` while `c.sw`). `styOf` maps the old "shaved" to "bare"; `styShaves(s)` says whether a style needs an edge. Dull edges are common (old razors, kitchen knives, shards); a very dull edge often leaves the lower region unshaved (a large patch with `gave: 1`).
- **Daily, `ghHairDay`** (from `ghDay`): regrowth (`hairDrive` pubic drive / `gp.rg`), ingrowns, itch and scratching, nick infection, rust and stropping, CP razors reissued monthly. Adults only from here: partner requests (`groomWish`, seeded per couple; consent from satisfaction, empathy, conformity, distance from own taste, trauma, bad shaves; refusal respected, re-asked at most 3 times, withdrawn after bad shaves, ends with the relationship), lice, then the decision (need × mood × energy × intimacy soon) and the tool (`groomEdge`: own, partner's, a neighbour's; black-market blade for 4 tokens; shards), then `groomShave` or `groomTrim`.
- **`groomShave`:** closeness, unevenness, missed patches, nicks (deep cuts become a minor `addInjury`), razor burn, folliculitis, HBV/HIV from a borrowed blade's owner (`stiCatch(..., "shared razor")`), the blade dulls; the result is logged in words.
- **Reading it:** `ghHair(c)` (pure; returns len, lenMax, lk, nicks with ages, pat, ev, close, burn, fol, itch, scr, ing, sig for cache keys), `groomNow(c)` (what the views draw: shaved/trim/natural), `groomText(c, brief)` (words for the exam and body notes). `gynVulva` draws per-strand length with `sAt` (patches long, stubble uneven), each nick, folliculitis and scratches; the body figure and back view use `groomNow`.
- **Test:** `dev/tests/groom.js` (40 days of behaviour and a dull-blade shave drawn at day 1 and 4).

### A9. Psyche and relationships (about lines 3698-3982)
- **`updatePsyche(c, A, r)`** (daily) moves emotions (`c.emo`), sleep, fatigue, resentment, fear, trauma, and drug withdrawal (`c.dep` ×.88 a day).
- **`psychDx`** uses onset counters in `c.mc`: depression, anxiety, PTSD, helplessness, insomnia, grief. Psychosis raises a `mental` incident.
- **Relationships:**
  - `buildRelations` creates `c.rel[{cid, t: partner|kin|friend}]`.
  - `notifyRel(c, kind)` spreads grief and fear to relatives, and moral injury to CP.
- **Readouts:** `cognition`, `labs`, `vitalSigns`, `mood`.
- **Thoughts:** `THOUGHTS` / `dailyThought` → `journal`.

---

## B. Reproduction

### B1. Hormones and the suppression field (about lines 1708 and 3196)
- **`gnrh(c)`** = Π(1 − factor). The factors are the field, energy availability, stress, illness, opioids, alcohol, lactation and CP implants.
  - Under the full field (`G.fieldLvl` .93) H ≤ .07: no cycles, low testosterone, few sperm.
- **`fieldDaily`** moves `G.fieldLvl` toward `FIELD[policy.field]`. It also costs confidence each day.
  - `G.aware` rises when women cycle; contraception only applies once `aware ≥ .4`.
- **Sandbox "field never on"** (`newGame(diff, {noField:true})`, start-screen checkbox `#nofield`): sets `G.noField`, `G.fieldLvl = 0`, `G.policy.field = "off"`, `G.aware = 1` (contraception known) and `G.awareSaid` before anyone is made, so `initRepro` builds every body without the field. `seedChildren()` adds the children born in the last 18 years (from each woman's `R.p`, father = her partner if old enough) to `G.infants`, sized by `childInit` for age, with puberty, menarche and milestones filled in; mothers of babies under a year get `R.lact` and `R.pp`. `fieldDaily` skips the off-field confidence cost and the relief hope bump while `G.noField` and the field stay off. Children eat from their parents' rations (no child ration exists), so such a city runs hungrier. Test: `dev/tests/nofield.js`; `h_nan`, `b_nan`, `child_test` and `vv_state` take a `nofield` argument.
- **Background findings:** `CASE_BG` marks findings that are expected under the field (amenorrhoea, hypogonadism, azoospermia).

### B2. `initRepro` and the daily cycle (about lines 1708-2069 and 14960-15075)
- **`c.rp` fields:**
  - shared: `org`, `dx`, `hx`, `lib` (libido), `H`, `seed`;
  - women: menopause age, cycle length `cl` and day `cd`, ovarian reserve, uterus, tubes, gravida/para, hormones (`E2/P4/LH/FSH/PRL/T/AMH/hCG`), Rh, `cycling`, `supp`;
  - men: baseline sperm count `scB` and current `sc`, motility, morphology, `testes`, `T`/`LH`/`FSH`;
  - baseline conditions: PCOS, endometriosis, fibroids, cervical cancer, menopause, varicocele, BPH, prostate cancer, STIs by age.
- **`reproDaily(c)`** (from `dailyHealth`) runs `reproF` or `reproM`, then `stiDaily`, then the organ dailies (12+).
- **`reproF`, in order:**
  1. libido;
  2. embryos (`embDaily`);
  3. pregnancy (`pregDaily`, which returns early);
  4. postpartum, lactation (`R.lact`), mastitis, menopause;
  5. under suppression: amenorrhoea and bone loss;
  6. otherwise the cycle:
     - `cycleHormones` and `ovDaily` (follicle, lining, mucus quality, sperm survival);
     - `mensDay` (period volume by day, products: pads, cloth or rags; leaks; iron loss; toxic shock from rags) and `cycDay` (ovulation pain, spotting, PMS, a 60-day diary `R.clog`);
     - on the follicle day: `ovulate` and `conceiveCheck`. `conceiveCheck` only records trying; conception itself is mechanistic (B3).
- **`reproM`:** testosterone and gonadotropins, scrotal heat, a 74-day sperm pipeline (`R.spq`, DNA fragmentation `R.dfi`), motility, and diagnoses (hypogonadism, azoospermia, oligospermia, ED, BPH, prostate cancer, torsion).
- **The living vaginal organ, `vgOf(c)` / `vgDaily(c)`** (women, 12+, physiology only):
  - lactobacilli, anaerobes and yeast compete, which sets pH and the Nugent score; BV at Nugent ≥ 7, thrush at yeast > .35;
  - atrophy, inflammation, discharge (`R.vg.dis`);
  - cervix position, adenomyosis, polyps, Bartholin's cyst;
  - basal temperature `R.bbt`.

### B3. Conception, pregnancy, labour (about lines 1878-2412)
- **Conception:**
  1. The encounter engine calls `spermIn(f, m, v, eid, want)`, which pushes sperm cohorts into `R.spm`; their survival depends on the mucus.
  2. `ovulate` creates `R.egg` (twin chance `R.dz`).
  3. `fertilise` creates embryos (`R.emb`), with aneuploidy by maternal age.
  4. `embDaily`: ectopic implantation at day 4, implantation at day 8 scaled by `receptivity`.
  5. `startPregnancy`.
- **`R.preg`:**
  - `d` = days since conception; `n`; `fw` = fetal weight in g;
  - `comp{pe, gdm, ecl}`; `fet[]{sex, pos, bw}`; placenta `pl`;
  - `afi`, `bp`, `hb`, `fhr`, `iugr`, `abrupt`, `rh`, `lab`;
  - gestational age `gaW = d/7 + 2`.
- **`pregDaily`** handles recognition (and terminations by `policy.terms`; unsafe abortion is in G4), ectopic rupture, hyperemesis, growth, miscarriage, chromosomal outcomes, GDM, pre-eclampsia/eclampsia, abruption, praevia, rhesus, stillbirth and labour onset.
- **`endPreg(c, kind)`** ends a pregnancy. `seedPregnancies` runs at new game.
- **Labour:**
  - `startLabour` creates `p.lab` and a `labour` incident.
  - **`labourHour(c)`** runs hourly via `reproHourly`: a Zhang-curve cervix, station, contractions, waters, cord prolapse, obstruction, fetal hypoxia → FHR class, oxytocin, scar rupture, and the CMU's choice of caesarean or vacuum.
  - **`deliver(c)`** (or `canalDeliver`) puts the babies into `G.infants` with genotype from `inherit`.
    - `birthMother` handles tear degree, sphincter injury, pelvic floor `R.pf`, and blood loss → PPH.
    - `nbExtra` handles Apgar, HIE, Erb's palsy and meconium aspiration.
    - `labRecord` writes `R.labs`; `partoSvg` draws the partogram.

### B4. Infants, children, inheritance (about lines 2881-3195)
- **Infants** in `G.infants` are not citizens: `{id, cid, sex, mom, dad, born, ga, bw, w, feed, gen, ...}`.
- **`infantDaily`:**
  - Feeding: breast, wet nurse, formula, or household food from 6 months.
  - `childGrow` follows the WHO medians (`GT`), with z-scores, catch-up growth and stunting. Puberty is arrested under a strong field.
  - Neonatal illness and mortality.
  - `childToCitizen` at 18.
- **UI:** `childFigureSvg`, `growthChartSvg`, `openChild` (`[data-child]`).
- **Inheritance:**
  - `gtOf(c)` infers a founder's genotype from their looks.
  - `inherit(mo, fa)` gives Mendelian ABO, Rh, eye colour and red hair, plus blended polygenic traits (skin, melanin, menopause age, cycle length, libido, face, body shape).
  - `applyGenes` writes them at 18.
  - Identical twins share `gen`.

### B5. STIs and other genital infections (about lines 2501-2593 and 14940)
- **`stiDaily`** runs each infection's course: chlamydia, gonorrhoea, syphilis (stages, neurosyphilis), herpes outbreaks, trichomoniasis, HIV (CD4 decline, no antiretrovirals).
  - Also PID and orchitis, UTI.
  - CMU cure via `careOK`, with screening, partner notification, and contact tracing into the Resistance intel.
- **HPV and hepatitis B:** `hpvDaily` (warts, clearance, cervical cancer) and `hbvDaily` (acute, fulminant, chronic, cirrhosis).
- **Transmission** is per act, in the encounter engine (`stiP`): by route, adjusted for BV, menstruation, ulcers, HIV stage, condoms and force.
- **`careOK(c, amt)` spends medical supplies when it returns true.** Call it only when actually treating.

### B6. Reproductive organs (about lines 2594-2880)
- **`organF`:** tubes and hydrosalpinx, fibroids, CIN 1-3 → smear/LLETZ → cervical insufficiency, ovarian cysts and torsion, caesarean niche, pelvic floor (`pfOf`) → incontinence and prolapse, breast lumps and cancer.
- **`organM`:** torsion, testicular cancer, Peyronie's, gynaecomastia.
- **`andOf(c)` / `andDaily`: the male organ state `R.an`.**
  - Testes: volume `tv[2]` (Prader mL), scrotal temperature, cremaster.
  - Stores: epididymal store `res`, seminal vesicle fill `svF`, volume.
  - Prostate: volume, PSA, Qmax, residual, IPSS, nocturia.
  - Erectile function `ef`, nocturnal erections.
  - Semen: pH, liquefaction, vitality, agglutination, white and red cells.
  - Ejaculations: `ej[]` (last 30), `lastEj`, `refU` (refractory until).
  - Conditions: hernia, hydrocele (`dx.hydro`; a woman's hydrosalpinx is `dx.hsalp`), balanitis → phimosis → circumcision, prostatitis, haemospermia, retrograde ejaculation, ejaculatory duct obstruction (`R.dx.edo`).
- **`andNow` / `andNowText`:** current arousal, and what recent sex left on him (render only).

---

## C. Sexual life (adults only)

Everything here is gated by `sxOk(c)`: alive, in the city, has a body and reproductive state, **age 18 or over**, not detained, not in conversion.

### C1. Desire, orientation, preferences, function (about lines 14670-14940)
- **`desire(c)`** returns 0-1.9 from libido, cycle phase, pregnancy, postpartum, diagnoses, fear, drugs, recent arousal, low desire and trauma.
- **`sxOri(c)`** is seeded: 90% heterosexual, 4% homosexual, 6% bisexual. `sxCompat(a,b)` checks two people match.
- **Satisfaction** is per partner, in `R.sxq[cid]`.
- **`kinkOf(c)` → `R.kk`:** preference strengths, a role (dom, sub or switch), a fetish, and escalation. `kinkDaily` lets interests grow with very high desire.
  - Injuries from objects (`objHarm`, `fbodyDaily` for anything retained).
- **`sdOf(c)` → `R.sd`:**
  - performance anxiety, premature ejaculation (`pe`), delayed ejaculation (`de`), anorgasmia, pain on penetration (`gpp`), low desire (`hsdd`);
  - treatments.
  - **The first call can seed an infection** (HPV, BV or hepatitis B, at background rates).
  - `sdDaily` drifts these values.
  - Remedies: `edBuy` (black-market ED pills), `priapism`, `penFracCare`.
- **`trOf(c)` → `R.tr`** (16+): sexual trauma level and type (freeze, flash, avoid, risk), and triggers. It fades slowly, but not while detained.
- **`cpOf(c, o)` → `R.cpl[cid]`:** couples over time (novelty, how well they know each other, conflict, asking).
  - `coupleAsk(hi, lo)` returns "yes", "reluct", "no" or "forced". "forced" is an assault and goes to C5.

### C2. The encounter engine (about lines 15076-15780)
- **`sxEncounter(a, b, kind, ctx)`** is the entry point. `kind` is partner, casual, affair, paid or group. In order it:
  1. chooses acts (`sxActs`) and protection;
  2. runs `sxSim`;
  3. handles pain findings, cystitis and conception (`spermIn`);
  4. handles STIs (`sxSti`);
  5. updates mood and the relationship;
  6. handles payment and patrols;
  7. writes the records.
- **`sxSim(a, b, kind, acts, pk, ctx)`** steps every 0.5 min. It covers:
  - arousal, drugs, foreplay and preferences;
  - breath play, which can be fatal (`rec.death`);
  - trauma triggers (a caring partner may stop), vaginismus;
  - ejaculation latency (log-normal, median 5.4 min);
  - penile fracture, tears, condom breakage;
  - orgasms and the refractory period, where he ejaculated;
  - heart strain.
- **Records** go to both people's `R.sx[]`: `{id, t, w, n, kind, dur, why, prot, where, out[], acts, sim, sat}`, format `rec.v = 3`. `sxTrim` keeps 40 records, with full simulations on the newest 6.
- **UI:** `openSxRecord` (modal), `sxRecordHtml`, `sxCurves`/`sxTimeline`/`sxChart`, `sxOverview`, `sxList`, `sxSection` (in the reproductive file).

### C3. Who has sex, and attractiveness (about lines 15782-16100)
- **`attrCalc(c)` → `c.att`** (18+): face, body, presence and youth, minus illness and smell penalties, turned into a percentile.
  - `attrSeen(o, t)` is one observer's view of another, seeded per pair.
  - `attractDaily` sets `R.arous` from seeing attractive people nearby.
- **`sexDaily`:**
  - The couple rate is intimacy × time together × desire, scaled by alert level and satisfaction, then decided by `coupleAsk`.
  - Also affairs, singles meeting, breakups, and solo activity (`sxSolo`).
- **Groups:** `groupDaily` / `runGroup`.
- **`swDaily`:** city sex work (`c.sw`). Officers are excluded. Each sale is `sxEncounter(..., "paid")`.

### C4. The ejaculation simulation
See E7. A visual simulation of one ejaculation of one man; it only changes him when "Counts" is on.

### C5. Sexual assault, castration (about lines 16951-17105)
- **Risk:** `saRisk` (empathy, temper, desire, drugs, history; officers higher).
- **Sources:**
  - `crimeDaily` (both people 18+);
  - `custodyDaily` (detainees 18+; castrated officers and OTA excluded);
  - `coupleAsk` "forced";
  - canal violence and canal sex work.
- **`saEvent(p, v, where)`:**
  - injuries, resistance, forced acts with no lubrication;
  - STI exposure (`prot = "force"`), pregnancy odds;
  - trauma and PTSD, pain on penetration, grudges;
  - reporting (much less likely from detainees, sex workers, or victims of a partner or an officer) → forensic care or an investigation.
- **The record** is `kind: "assault"` in both files.
- **Invariant:** assaults never go through `sxSim` and never store an orgasm. The victim's line in the chart is fear, never arousal.
  - The attacker's line is their arousal level (the user asked for it to show), from the state snapshot `S.st[cid]` taken at the time: desire, intoxicants (`STREET[k].mult.desire`), fatigue, pain, age and castration. It rises and holds, and falls away after ejaculation (`saArous`). The Why section says so.
- **Castration:**
  - `castrate(c, kind: court|aug|cell, why)` applies it; `excised(c)` checks for it.
  - Routes: `sentenceCastration` (courts), the `castration` implant, and the cell punishment (`castrateDetainee`).
  - Excised men have no external view or ejaculation. The views draw the scar.

---

## D. The city

### D1. Units, incidents and dispatch (about lines 4104-4393 and 12771-14290)
- **Units:**
  - Fields: `id`, `des`, `rank`, `div`, `post`, `loc`, `duty`, `task`, `hp`, `pid` (their person), `aug`, `afx`, `skills`, `cond` (conditioning), `moral` (moral injury), `merit`, `squad`, `corrupt`.
  - Tasks: move, work, recover, interrogate, train, surgery, room.
  - Helpers: `moveUnit`, `unitFit`, `strength`; `hurt(u,d)` (OTA take ×.3 damage, armour reduces it, death costs confidence).
- **Incidents:**
  - `addInc(type, o)` builds `{id, type, sec, cid, t, exp, diff, threat, posture, workEnd}` from the `IT` table, and auto-pauses at severity ≥ 3.
  - `postures(i)`: medical types allow only medical; lethal only at the JW or AJ alert levels.
  - `successP` adds unit strength, HELIX, leadership, squad cohesion and pair ties.
  - `dispatch()` (units may refuse) → on arrival, `work` → `resolveInc`.
  - `expireInc`: an assembly becomes a riot, a collapse kills critical cases, a body seeds disease, xenian becomes zombie.
  - `riotTick`.
- **Sources:**
  - the living city (curfew, theft, assembly, escape);
  - `generate()` (collapse, ambush, xenian);
  - ration riots, medical events, Resistance actions;
  - dossier buttons (arrest, raid).
- **Command view:** `vCommand` → `drawMap`, `drawQueue`, `drawDispatch`, `drawOps`.
- **Units view:** `vUnits`; unit profile tabs (`unitTab`).
- **Careers:** ranks `PROMO`, `promote`/`demote`, courses `COURSES`, `audit`, discharge, defection.
- **Officers:** `makeOfficer`; `officerDaily` (fixed 2600 kcal, implants, psych, corruption).
- **Recruitment:** `recruitDaily` (applicants 18-45).
- **Squads:**
  - `G.squads`, with ties in `G.ties`.
  - `unitSocialDaily` covers affinity, mentoring, fights, corruption spreading down from a corrupt leader, and squads refusing to deploy.
  - `familyDaily`: officers divert rations to hungry relatives.

### D2. The living city (about lines 4472-4755)
- **An hourly utility AI** for every person.
  - `initAgent(c)` → `c.ag` holds the current activity, timelines, ration tokens, loneliness, suspicions, affinities and a daily goal.
  - `lifeHour(h)`: `citizenOptions` scores every activity as a sum of named reasons, then `decide` takes the best plus noise. `doAct` applies it: work, social contact, trade, theft, scavenging, informing, protest, meetings, resistance operations, escape.
  - `exposed()` is the detection roll.
- **Policing:** when someone is caught, an officer on the spot may deal with it through `cpDiscretion`, according to `policy.discretion`.
- **Officers:** `officerHour` (patrol styles: vigilant, predatory, lax).
- **Daily:** `lifeDaily` handles tokens, absences and goals.
- **Dependencies:** production and ration collection depend on the hour's activity.

### D3. Economy, rations, confidence (about lines 4984 and 5020-5230; views at 5561-5740)
- **Rations:** `distribute()` serves people in status order at the policy times. Capacity comes from ration workers and escorts; extra rations go to pregnant and lactating women under the maternal policy.
- **Stability:** `computeStability()`.
- **Ledger:** a daily allocation, unit upkeep, water, heating and supplements. Production adds credits hourly.
- **Confidence (`dc`):** the quota ratio, stability, scrutiny, deaths, open incidents, Resistance actions, deficit, generous rations, alert level.
  - The game ends at `conf ≤ 0` ("relieved") or with fewer than 25 alive ("collapse"). Neither happens in sandbox.
- **Disease:** `DIS` (flu, dysentery, TB), SIR spread per block, `cmuCapacity`.
- **Views:** City status (`vCity`, sparklines from `G.hist`); Rations (`vRations`, which writes `G.policy` on every input and saves).

### D4. Detention and interrogation (about lines 5232-5286 and 12816-13248)
- **Detention:**
  - `detain()` (10 cells), `release`, `relocate` (Nova Prospekt), `amputate` (execution).
  - `castrateDetainee` (18+).
  - `startInterrogation` (a unit task: JURY 90 min, others 150).
- **The interrogation room:** `openRoom` → `startRoom` (sets real time).
  - Each action costs game minutes, and the city advances with them.
  - `roomAsk` → `respond`. Whether the answer is true, made up or a lie comes from `pTalk`, `pTrue` and `pFab`.
  - Substances: `SUBST` (fictional compounds) and `dose`, with `acute()` arrests.
  - `endRoom`.
- **State:** `IS`; `G.leads[]` (each lead's `real` flag is hidden from the player); `c.know`, `c.falseConf`. `actOnLead` turns a lead into an incident.
- **Cells view:** `vCells` / `drawCells`, which also hosts the conversion panel.

### D5. Augmentation (about lines 13278-13700)
- **Tables:**
  - `AUGS`: about 60 Combine implants. Each has a procedure, minimum rank, cost, decay, immune load, neural load, faults, effects, reversibility and prerequisites.
  - `PROCT`: procedure types. `CX`: complications. `FAULTS`. `AUG_COMBOS`.
- **Surgery:** `installAug` / `explantAug` → a surgery task → `finishSurgery`. Death on the table and complications are both possible.
- **Daily, `augDaily(u, p)`:** integrity decay, rejection, faults (seizures, strokes, arrest), HELIX maintenance, neural overload.
  - It writes `u.afx` and `p.augPh`, which feed physiology.
- **Capacity:** neural capacity is 3 + brain/40 (7 for OTA). Without any HELIX unit nothing is maintained.
- **The Division Leader kit** (`DVL_KIT`) includes castration and is refitted daily.

### D6. Conversion: the Stalker programme (about lines 4756-4963)
- **Sentencing:** `sentenceConv` → `c.conv` (build, purpose, staged plan). `convDaily` → `convStage`, which waits for health, credits and supplies.
  - Each stage risks death and complications.
  - Body changes include `loseLimb` and actuators.
- **Completion:** `convComplete` either sends the person to the Citadel or makes them a Stalker (`c.stk`).
- **Effects:** `G.stkEff` feeds factory output, water safety, sensors, medical capacity, and fear.
- **UI:** in Cells (`convPanel`).

### D7. Street drugs (about lines 16122-16240)
- **Drugs:** `STREET` lists moonshine, morphium, redline, lullium, canal weed, dreamshade, glow and ardor.
- **Daily:** `drugsDaily` → `drugPerson` (peer effects by block) → `useDrug`. Covered:
  - dependence, tolerance, withdrawal;
  - overdose, much higher for stacked depressants or after a lapse;
  - injection abscesses and HIV;
  - bad trips and psychosis.
- **State:**
  - `c.drug[k]`, `c.druglog`;
  - `c.drugFx` (read by the sex engine);
  - `c.dep`;
  - `c.bac` (blood alcohol, read by the ejaculation plan).
- **Gate:** `drugOk` = 18+ and in the city. Canal people use `canalDrugs`.

### D8. The canals and the Resistance (about lines 16222-16933)
- **Canal people:** `c.gone` with `c.canal = {camp, role, ...}`.
  - Camps: `CAMPS0` (four camps). Roles: `CROLE`.
  - `resInit()` creates `G.res` lazily.
- **`resDaily(day)`, in order:**
  1. Contacts and the railroad.
  2. Per camp: scavenging (Xen attacks, patrols), food sharing, disease, medics, Vortigaunts.
  3. Canal sex work, couples, drugs, violence.
  4. Per person: births, physiology, death, psyche.
  5. Morale and leadership.
  6. Resistance operations, intel, uprising.
- **Unsafe abortion** (`ABM`, in the canals and the city's black market): poisoning, perforation, retained tissue, bleeding, infection, Asherman's syndrome, emergency hysterectomy.
- **City contacts:** `resContactsInit` creates 1-2 city contacts; everyone else with Resistance leanings is a sympathiser. `contactDaily` moves supplies and extracts people by rail.
- **Railroad:** four stations; `railDaily` moves people one station a night. They can be caught, killed or delayed, end in a camp, or go on to the Outlands.
- **Fog of war:** `intelAdd(kind, id, conf, src)` → `G.res.intel`. Camps become `found` at confidence ≥ .6; contacts are revealed at ≥ .7. `known()` is always true in sandbox.
- **Network actions:** `resOpsDaily` chooses among depot raids, sabotage, ambushes, Nexus rescues, freeing Vortigaunts and killing collaborators.
- **Uprising:** `uprisingDaily` builds pressure. A rising needs fed, healthy camps.
- **Overwatch's side:** sweeps, camp raids, the checkpoint, informants. `resResolve` and `resExpire` handle the outcomes.
- **View:** `vRes` (camps, people, rail, intel, log). `turnDouble(c)` sends a captured outsider back as a double agent.

### D9. Death records: the Graveyard (about lines 17197-17357)
- **`deathManner`** classifies the cause text.
- **`deathRecord(c, cause)`** is written at the moment of death: the chain of causes, contributing factors, injuries, organs, last vitals, survivors, and where the body went.
- **Storage:** `G.graves` (cap 600; the 60 newest keep the full file), via `compactDead`.
- **Fog of war:** canal deaths are listed only if seen.
- **View:** `vGraves`.

### D10. Case engine and the diagnostic examination (about lines 14292-14670)
- **`CASE_DX`:** about 100 hidden-diagnosis entries `{k, n, sys, p: c => severity, ex: (c,s) => findings, t: tests}`, evaluated against the live simulation by `caseTruth(c, mode)`.
  - The general case-trainer UI is gone. The engine now serves the reproductive file's **diagnostic examination** (`reproExamTab`, reached by "Begin diagnostic examination"; `RSUB`).
  - That screen shows history (`reproHistory`), the focused exam (`reproExam`), investigations (`reproTestResult`, seeded so a repeated test gives the same result) and an impression.
- **Gates:** the exam is adults only (button and tab). `reproInspection(c)` writes the pre-inspection note; genitalia are "Not examined" under 18.

---

## E. Rendering systems

Conventions are in ARCHITECTURE §8.

### E1. Conventions for anatomical art
- **Ids per view and person:**
  - body figure: `fb` front, `bb` back, `sb` side (disabled);
  - `hf`: hands and feet (not height-field; the prefix collides);
  - `v`: vulva and male external view; `x`: speculum;
  - `af`, `au`, `am`: andrology front, ultrasound, microscope;
  - `ra`: internal anatomy.
- **Per-person "genes"** are cached on `lookOf(c)`:
  - `bd` frame, `gd` genitals, `sg` skin, `hg` hair, `bh` body hair, `brg` breasts, `hn` hands;
  - `hp` pubic pattern, `vv` vulva, `nav` navel;
  - `ejk` ejaculate volume factor, `pfm` pelvic floor and propulsion.

  Versioned generators upgrade old saves in place (`maleGenes2` v2/v3, `vulvaGenes` v2-v4).
- **Scale:**
  - Body figure: `bodyModel` (`K` = 5 px per inch of height; `M.cmU(cm)`).
  - External views: **19 view units = 1 cm**.
  - `andFront`: 9 px/cm.
  - Ejaculation: `EJU = 1900` units/m, `EJML = 19³` units³ per mL.
- **Height-map paint:** red = height (128 is resting skin), green = direct light (creases lower), blue = blood (body) or fine texture (exam views).
- **Filters:**
  - `skinLitDefs` (`${id}L`): finished lit skin on the body figure.
  - `reliefDefs` (`${id}E`): grey hard-light relief. It is the exam views' fallback until the height-field picture exists, and permanently if `HFOFF`.

### E2. Body figure (about lines 6297-8827)
- **Entry points:**
  - `openBody(c)` opens the modal (`BODYX`: 0 clothed, 1 exam, 2 face, 3 back, 4 hands and feet).
  - `bodyHtml`, `bodyFigureSvg(c, exam)` → `{svg, fnd}`, `bodyBackSvg`, `handsFeetSvg` (state from `hfState`).
  - `bodyModel(c)` holds the geometry.
- **Inputs:** `c.ph`, `c.org`, `c.inj`, `c.rp`, `c.conv`, implants, mobility, hygiene, fat, weight and height.
- **Supporting pieces:**
  - skin markings (`skinGenes`), body hair (`strandField`, `hairGenes`/`hairDrive`, Dupertuis escutcheon types);
  - breasts (`breastGenes`, `breastSag`, `ptosisGrade`, `breastArt`);
  - composition (`bodyComp`, `torsoAnatomy`, `limbAnatomy`);
  - injury markers (`data-fm`/`data-fi`).
- **Genitals on the standing figure:** `genFrontMale` (its own LIT slot, from `andOf`/`andNow`/`andPenisGeo`) and `genFrontFemale` (a fine patch, LIT slot `${id}V`).
  - Under 18 the figure wears underwear.
- **Zoom and pan:** `BODYZ`, `bzBind` (wheel, pinch, drag); `bodyZoomed` runs `litSwap` and crops filter regions; `bodyLive` patches once a second.
- **The side view is disabled.** `bodySideSvg`, `sideModel` and `sideNotes` are still in the file, unused. Leave them alone.

### E3. Examination views (about lines 9150-11861)
- **`gynVulva(c, o)`** draws both the vulva view and the male external view (`MALE`, `LITM`, `LITB` flags). Options:
  - `pose`: rest, part, strain, wide;
  - `close`: close-up;
  - `ej`: the ejaculation framing, with the belly above;
  - `info`: an out-parameter for findings;
  - `wz`: extra wet hair zones.

  It builds the height maps (`hmA`…, `hV1`…), the material map, conditions by stage, fluids (into the material map once lighting works: `SURF`), the buttocks in lithotomy, and hair strands into `HFH`.
  - For a man with `o.ej` it writes `o.info.ej` (the frame, tip, shaft axis `axs`, outlines `poly`/`polyD`/`polyS`, the glans path, the navel, fat, hair, `Lcm`, the scrotum bounds and the anus).
- **Male view:**
  - `andShow(c)` gives arousal and tumescence: live, or forced by `EXTV = {cid, ar, tum?, post?}`.
  - `andPenisGeo(c, tum, fatHide)` gives centimetre measures: grower or shower, foreskin coverage, phimosis, cremaster and cold.
  - `andPenisSvg` returns the outline polygons, tip, direction and shaft axis; `andScrotumSvg`; `andCastrSvg` (scar).
  - `extCtl` provides the buttons: Now / Soft / Erect, Ejaculate, Slow motion, Counts.
  - `extPre` prefetches the other state and the ejaculation framing.
- **Female views:**
  - `gynState(c)`.
  - `gynFront` (to-scale cutaway with animation), `gynSide` (sagittal).
  - `gynSpeculum` (height-field lighting with the exam lamp, `data-hfl`).
  - `gynFlora` (microscope), `gynCycle`.
  - The vulva model: `vulvaGenes*`, `fluidState`, `anusGenes`/`anusState`.
- **Andrology:** `andFront`, `andSide`, `andTestis` (ultrasound), `andMicro` (semen at ×400), `andChart`, `andFindings`.

### E4. The reproductive file (about lines 11862-12648)
- **View state:**
  - `RVIEW` (default "front"; "vulva" and "ext" swap between the sexes);
  - `GYV` and `AGV` (view lists);
  - `VVZ` (close-up), `VVP` (pose), `EXV` (wide or speculum).
- **`rpSvg(c, k)`** dispatches the views. It has side effects for the male `ext` view: it sets `EXTV` from `EJV.st` and sets `EJGEO`, and when `EJV` is his it wraps the view in the ejaculation markup.
- **Layout:** `reproLayout` (sections with a sticky nav `data-rpgo`); `reproTab`; internal anatomy (`pelvisSvg`, `fetusSvg`, `femAnat`, `maleAnat`).
- **Probably dead:** `maleAnatV1` and `reproAnatomy` have no callers.

### E5. Height-field lighting (about lines 11869-12048)
- **Markup:**
  - `<g data-hf data-rx data-hk data-hfv data-hfk [data-hfb] [data-hfl]>` around a hidden height map (`data-hfh`), plus a material map (`data-hfm`: R = wet, G = thin tissue, B = fluid depth).
  - `data-hfk` is the hash of the final SVG, so **builders must be deterministic**; otherwise every refresh relights.
- **Preparation:** `hfTight` gives each blur a tight filter region, because full-size regions killed phones. While lighting works, the live filters are made inert (`data-hff`).
- **Pipeline:**
  1. A `MutationObserver` runs `hfScan` → `hfDo` on visible groups.
  2. Hits come from `HFC`; otherwise the slot's last picture is shown while a job is queued.
  3. `hfPump` runs one job at a time and remakes a slot at most every 2.5 s.
  4. `hfOne` rasterises the maps and colour, runs `hfShade` (async, yields every 12 ms) and `hfHair`, and exports a JPEG blob into `HFC` with its owner CID.
- **Failure:** `HFOFF` after 3 failures restores the filter relief for the session.
- **Caps:** `HFC` 16, `HFL` 10, `HFH` 30, pool 14. Person-scoped by `hfScope`.
- **Diagnosis:** `HFSTAT`.

### E6. LIT: the body figure's lighting (about lines 6616-6652)
- `LIT(slot, bb, px, cl, inner)` and `LITD(defs)` mark groups. `litSwap` (called by `bodyZoomed`) swaps in cached pictures **only when the box `bb` matches**.
- `litQueue` / `litNext` rasterise one at a time to PNG blobs (canvas zeroed after). `LITC` is capped at 28.
- Failure: `LITOFF`; a failed key goes into `LITBAD`.

### E7. The ejaculation simulation (about lines 9238-9745)
**What it is.** One ejaculation of one man lying on his back, simulated and drawn in real time over his lit external view. It is different every time but always within what that man can do. "Counts" (`EJK`) makes it real for him: his stores empty, it goes in his record, and he has a refractory period. Otherwise it is a demonstration that changes nothing.

- **The plan:**
  - `ejProfile(c)` (null for women, under 18, or excised) sets out what he can do:
    - volume (from `andLive` × `ejK`, his own factor; about 1 in 30 men have hyperspermia), and days since he last came;
    - pelvic floor and propulsion (`pfMale`), force, elevation;
    - thickness, pus, blood;
    - BPH, prostatitis, retrograde ejaculation, ejaculatory duct obstruction, testosterone.
  - `ejComp` gives the composition: pre-ejaculate, prostatic fluid, seminal-vesicle gel and sperm. It is set per man and changes spurt by spurt (prostatic early, vesicular late), and it fixes the gel strength and liquefaction time.
  - `ejPlan(c, seed)` (a random seed per run) makes 5-16 contractions about 0.6 s apart, each gap 0.1 s longer, wet ones then dry. Each wet pulse gets a volume, speed, angle and composition. The plateau (`tB`) and emission (`tE`) phases come first.
  - `ejAdjust` changes the timing and strength for premature or delayed ejaculation, opioids and alcohol.
  - `ejLook` sets colour, opacity and blood.
- **The run:** `ejStart(cid, slow)` creates `EJRUN` (R) and drives `ejFrame` with `requestAnimationFrame`. Each frame:
  1. `ejFit` sizes the fields: settled height `hS`, moving `hD`, blood `pS`, gel `gS`, clear `qS`, plus per-tile flags. They are 1.2-2× the view.
  2. `ejGround` builds the surface the fluid lies on. A lean belly is hollow and a fat belly is a dome; there are the navel pit, the penis ridge, the scrotum dome and hair density. The result is cached in `EJC` per lit picture.
  3. It waits for the lit picture, the overlays (`ejOver`) and the plate (`ejPlate` inpaints the skin behind the penis with `ejFill`, pull-push).
  4. `ejMotion` handles pulses, the urethral wave, anal and perineal contraction, testes and breathing. `ejPen`, `ejLow` and `ejBelly` displace the mesh.
  5. `ejStep` runs 4 ms substeps:
     - pre-ejaculate beads at the tip;
     - ballistic ropes (gravity `EJG`) that break up by viscosity, with satellites;
     - landing as ribbons, skid, splash and run-off;
     - fluid running down the shaft, into the navel, into the hair, and down to the perineum.
  6. `ejRelax` is a budgeted thin-film flow, pinned by gel and held by surface tension.
  7. `ejShade` draws the fluid (`data-ejf`) and its wet darkening (`data-ejm`, multiply), with colour by gel, clarity, blood and lumps, plus highlights and drying cracks.
  8. `ejWarp` copies the lit picture into `data-ejw` and moves the penis, scrotum, perineum and belly on mesh grids. The penis is clipped to its outline and drawn over the plate, so the skin behind it never moves. It redraws only the changed boxes.
  9. `ejAir` draws the ropes in the air and their shadows on `data-eja` (at most 800 px wide; it wipes only the box drawn last frame), plus the opening at the tip (`ejMeatus`).
  10. `ejChart` draws the side trajectories, the landings seen from above with body landmarks, and the contraction timeline (`data-ejc`). `ejText` writes the account.
- **When it is done:** `ejCount` runs if counting is on (`A.res`, the `A.ej` record, `A.lastEj`, `A.refU` from `ejRefr`; a counted run is refused while `G.t < A.refU`). The afterwards buttons are enabled.
- **Afterwards, `ejAfter(cid, T)`** with T in `EJT` = 1, 5, 20 or 60 min:
  1. A veil snapshot (`data-ejs`) is taken.
  2. `ejAdvance` fast-forwards liquefaction (`ejLiq`), flow and drying (`dS`, solids `sol`).
  3. `ejState` gives two-stage detumescence. `ejZonesAt` gives the wet, then matted, hair.
  4. The view is re-rendered at the new state, and `ejRemap` carries the fluid on the penis to its new shape.
  5. `ejPre` prefetches the next step. The veil fades when the new picture is ready.
- **Lifecycle and memory:**
  - `ejWatch` (every second) runs `ejPurge` once his external view has been off screen for 2 checks (another view, tab, person or screen). `ejPurge` stops the run, zeroes every canvas, clears `EJC`, `EJV` and `EJGEO` and his hidden panes, and empties `#hfpre`.
  - `ejStart` drops the previous run's detached canvases (`ejDrop`). `ejFit` does the same when the pane's canvases are replaced.
  - Pressing Ejaculate sets real time.
  - Nothing about the run is saved, except the counted record.
- **Globals:**
  - `EJV` = UI mode `{cid, slow, txt, st, wz}`;
  - `EJRUN`, `EJGEO`, `EJERR` (the last error that stopped a run);
  - `EJK` (Counts, global);
  - `EJC` (cap 2), `EJGONE`.
- **Tests:** `e_rob`, `e_after4`, `e_mem`, `e_trail`, `e_multi`, `e_prof`.

### E8. Event handling in the reproductive file (about line 12160)
One delegated click handler, in this order:
- **`data-gyv`:** switch view (lazy render).
- **`data-exv2`:** wide or speculum.
- **`data-vvp`:** pose.
- **`data-vvz`:** close-up; purges the ejaculation.
- **`data-eaf`:** afterwards step.
- **`data-ejk`:** Counts toggle.
- **`data-ejv`:** "1" Ejaculate, "2" slow motion:
  1. refused during the refractory period when counting;
  2. purges another man's run;
  3. sets real time;
  4. frees old canvases;
  5. re-renders, then `ejStart`.
- **`data-extv`:** Now / Soft / Erect; purges the ejaculation.
- **`data-rpgo`:** section navigation.

The diagnostic exam buttons (`data-rexam`, `data-rtest`, and others) have their own handler. In the body modal, `data-bz` controls zoom and `data-bx` switches the view.

---

## G. Life mode: living as one citizen (the `LIFE MODE` section, test)
- **Modes:** `G.mode` is undefined/"dispatch" for the dispatcher game, "life-setup" while a character is being created, "life" while living. `G.player` is the player's CID; `isPlayer(c)`, `playerOf()`.
- **Start menu:** titled "City 15" over a night scene (`#mbanner`, `luStrip("plaza")`, filled by `showStart`), the Resume button, then two cards (`.menu2`): "Live in City 15" first (`[data-life]` = hardcore, normal, sandbox → `lifeStart(mode)`) and the dispatcher's (unchanged `#diff`, `#nofield`, `#begin`). The menu and the creation screen take the life palette through `.start` and `.create`.
- **Creation (`#create`, state `LC`):** `lifeStart` builds a sandbox city with saving held off (`NOSAVE`). `lcRoll` picks a seed and (hardcore) a random resident aged 18–70. `lcBuild` rebuilds the candidate deterministically from the seed (it swaps `Math.random` for `seeded(seed)` while calling `genCit`), resets `c.look`, applies ethnicity (`ETHN`: skin index, hair and eye colours, curl) and, in sandbox, the form `LC.f` (age 18–70, height, BMI, job, hair colour, `CURLS` hair type, eyes; `bodyGenes.bs`, `breastGenes.shape`; `genGenes` hs/hd/mons/lab or len/gir/circ/tes, `vulvaGenes.majSh`, `maleGenes.fsk`, `maleGenes2.grow`; pubic style via `groomPref`/`ghHair`). `lcRender` draws the portrait and figure (clothed/unclothed/back/face) or, as view 4, the external genitals (`lcGen`: `gynVulva` whole or close, her `pose` rest or part, his soft or hard through a temporary `EXTV`; wrapped in `.rpview[data-cid]` so the height-field lighting keeps the candidate's pictures) and `lcSum` the summary; a 700 ms poll redraws when the lit skin is ready. `lcBegin` puts the candidate in the city (replacing a resident of the block with no family), sets `G.mode = "life"`, `G.player`, `G.pAct`, and enters at `#you`.
- **Places, travel and the life screens (the "life sim's own screens" section, after the life-mode click handler):** the player is always in one place, `G.pLoc`, a key of `LPL`: `flat` and `block` (inside your building: `in`, no curfew, no patrols; their map position comes from the block letter and number), `streets`, `market` (residential), `plaza`, `terminal`, `station` (Trainstation Plaza), `cmu` (Nexus), `floor`, `lockers` (Factory 3), `canals`, `ruins`, `fence` (outlands) and `cell` (only while detained, `lock`). Each place has its district `a` (SECT key; becomes `ag.sec`), scene `sc` (for `luStrip`), map position `X`/`Y`, `idle` (the simulation activity while there doing nothing: `home` indoors, `wander` outdoors, so being out after curfew is exposed hourly as for anyone), `do` (keys of `LDO`), `job` (the work done there), `who` (activities of the people you would see there), `ms` (which masturbation place set `msLoc` returns from here) and a line of description. `LDO`: `act` activities run hour by hour by `playerHour` until stopped (`G.pAct`; tapping again stops; one that is not possible yet, the shift or the market or the dark, is waited for and begins on the hour; one that is impossible, no work or no tokens, is refused) and `min` actions done at once by running `step()` for their minutes (`wash` at the basin, `shower` in the factory: `lpWash` raises hygiene by water policy and cleans the groin record `ghOf` and a session's residue). `lpGo(to)`: minutes from `lpWalk` (map distance × 4 m × 1.25 for streets ÷ `lpPace`: 80 m/min slowed by age past 60, fatigue over 55, pain, illness, a walking aid, BMI over 35 or under 16, a hurt leg; plus scanners entering or leaving the Nexus or the station, the gap in the wire for the outlands, stairs out of your building), `G.pGo` while walking (`playerHour` records wandering), `step()` per minute, extra burn and fatigue, and out after curfew `exposed(c, "wander", sector, hour, f)` once per district crossed with `f` = the share of an hour spent there × 1.6; detained on the way → the cell. `lpSync` keeps the place true: the cell while detained, the flat on release (logged), the place of the current activity for old saves; it also creates the agent if missing. `lpOf(c, act, sec)` is where an activity is done; `playerHour` uses it when `G.pAct` names an activity not offered where the player is (scripts and old saves), so headless runs that set `G.pAct` still work. Too ill outside: home. `lpWho`: the household at home, neighbours visiting on the landings, people in the district doing the place's `who` activities (workers only of that job), other detainees in the cell, Civil Protection units in the district outdoors; named if known (`lpKnown`: family, friends, your block, your work), otherwise described (`lpLooks`). The feed (`lpFeedH`) merges `G.pFeed` (`lpLog`), the player's `G.log` lines and their agent log. Screens: `vHere` (route `#here`: scene, Now with the description and today's hours, Here you can (activities, masturbation from this place, your partner when at home and in), Go somewhere with quick buttons (home, work, rations, market with minutes), Who is here, What has happened), `lpMap` (modal: SVG map of the districts with every place, and the list by district with minutes and notes from `lpNote`: curfew, market hours, the next ration, where you work), `vTown` (route `#town`: the rules on the wall: curfew, ration times and your ration by status tier, water, tokens; the screens: the mood by alert level and the broadcasts; what people are saying: deaths and arrests among people you know or in your block in the last three days, incidents in your block or district, a beating you saw), `vPeople` (route `#people`: close relationships as cards with portrait, relation, feeling from `ag.aff`, and state; your block; your workmates; redrawn once a game hour). `lifeNav` draws the four entries (the place's name, City, You, People; a bottom bar on phones) and `lifeTop` the top bar's needs. Escape: `LDO.escape` at the fence, only in the dark (`lifeCan`), confirmed first; three hours of the simulation's escape activity and the life ends as leaving the city. Test `dev/tests/life_places.js`.
- **Home: the communal flat (the "home: the communal flat" section, after the life screens):** at the start of a life (lazily, `lhHouse` from `lpSync`) the city is re-housed: in each block, households (people joined by `LHKIN` ties in the block) are spread over as few flats as the block fills (8 to 11 to a flat; with six people a block is one flat), one household to a room, a single adult sometimes put in with a single of the same sex; each room has a door state (`door`, `curtain`, `none` after a raid), the shared washroom and toilet `door`, `bolt` or `none`. `G.flats[key]` = {k, block, n (the unit name, now also `c.apt`), rooms [{hh, kin, shared, door}], doors}; `c.flat`, `c.froom`. `lhPlace` houses newcomers. The dispatcher's city is never re-housed. **Flatmates, minute by minute** (`lhMinute` from `step()` in life mode, the player's flat only): each resident at home (`lhHome`) has a state in `G.fl[cid]` {rm, d, k, until, with}: asleep in their room when the simulation has them sleeping, otherwise a new choice whenever the last ends (`lhPick`: rest in their room, the kitchen at meal hours and with hunger and loneliness, the washroom mornings and evenings by hygiene, the toilet every three hours or so while awake (until bladder and bowel are simulated)); the toilet and washroom take one at a time (others wait in the corridor); if the player is in there they try the door (`lhTheyCome`: a bolt holds, a door gets a knock, no door and they walk in: `G.pWalkIn`). **Intimacy in the flat** (`lhIntimacy`, adults only, `sxOk`): couples sharing a room: each minute a chance equal to the daily expectation the sex system computes for them (intimacy, togetherness, desire, libido, satisfaction `sxQ`, alert level) times the hour weight `LHHW` divided by their opportunity minutes (`lhOpp`, the hours their previous day kept them home, asleep counting half), times privacy (someone awake in the room .04, someone asleep .4, a curtain .6, no door .4, people in the corridor .75, the player in the room 0) and the body (fatigue, pain, illness); at most once a day; the answer comes from `coupleAsk` and the encounter is the sex system's own `sxEncounter(hi, lo, "partner", {where:"at home", t:G.t})` (the record carries the real time), so they are busy for its length (`k:"sex"`); "forced" goes to `saEvent` as in the daily pass and is never shown. Solo sessions the same way from the daily pass's solo chance, where they can be alone (their room, the washroom), through `sxSolo(c, pr, away, G.t)`. `sexDaily` skips the partner encounter and solo sessions for the player's flatmates (`lhMine`), so nothing happens twice; about 60% of the rate elsewhere comes out (privacy). **Walking in** (`lhGoRoom` → `lhDoor`): a shut door with someone behind it offers knock, open, listen, and when adults are having sex or alone and there is a gap (a curtain, or a chance), look through the gap. Opening on someone private is a scene (`luEvent`: what you see (`lhScene`; nothing is described of anyone under 18 beyond the door being taken), your thought, their line (`lhReact` by temper, empathy, conformity, closeness), choices); feelings change (`lhAfter`: their affection, grudges in the hot-tempered, word going round the flat), sex may stop (`lhStop`). **Watching** (`lhPeek`, adults only): minute by minute, a chance of being noticed each minute (the gap, the light, the act), the player's `rp.arous` rising by attraction and desire (it carries into a masturbation session's starting arousal); seen: a confrontation (or, for someone who likes being watched, a look held too long). **The screen** (`vHome` from `vHere` when at the flat): the room's scene; Now with "Right now" (`lhNow`: thirst, a pad overdue, exhaustion, hygiene, an angry wound, rations soon, the shift soon); the Rooms | Needs switch (`G.pLens`): rooms (your room, corridor, kitchen, washroom, toilet; the corridor lists the other rooms' doors) with dots for who is in them, or need groups (`LHG`: rest, body, food and drink, mind, intimate, people, things) with each action's room; people chips (`lhPerson` cards); four main actions and "More" grouped by need. Actions `LHA`: sleep, a nap, the window (`lhWindow`: the street from the simulation), the wall (`lhWall`: the next flat: a couple, snoring, a baby, a quarrel), the diary (`lhDiary` into the file's journal), the mirror (body view), underwear, masturbation and the partner, your things, the tap (`lhDrink`: water policy, rationed hours, the rumour), the kitchen table, listening to the flat, washing face and hands, all over, hair, the pad or rag (`lhPad`, the period's `prod`, `bl`), a wound (`lhWound`: infection), clothes (`lhClothes`: lice), the toilet (`lhToilet`, simple until the bladder and bowel model). Timed ones run `step()` for their minutes with `G.pBusy` set (so flatmates can come); a walk-in stops them early. **People** (`lhPerson`, `lhTalk`): portrait, relation, what they are doing, how they look (`lhShows`), how you stand (`lhAffW`); talk (through `interact`), ask how they are, comfort, hug, share food (250 kcal of today's ration), ask for food or a token, complain, argue (a fight in the hot-tempered), your partner (`pxAsk`); replies by temper, empathy, conformity, mood and affection, logged as speech. The masturbation window at home takes its walk-in candidates from the adults awake in the flat (adults only; it used to include relatives of any age). Test `dev/tests/life_home.js`.
- **Bladder and bowel (the "bladder and bowel" section, before `lhMine`):** state `c.bb` (`bbOf`, seeded per person): `u` urine in the bladder (mL), `capB` base capacity (women about 420, men about 480 mL, ±20%), `oab` an overactive detrusor (8% plus 0.4% a year past 40), `flow` peak flow (mL/s), `tc` colon transit (h; women slower), `pg` prostaglandin-sensitive bowel at periods (30%), `si` small-intestine residue, `col` colon and `rec` rectum stool (g), `k` stool form (Bristol 1-7), `gas` (mL), `lastU`, `lastB`, `bol` recent drinks, `hem` haemorrhoids, `wake` woken by the bladder, `fPrev` last fear. Run each minute for the player (everywhere) and the people of their flat (`lhMinute` → `bbMinute`). **Urine** (`bbMake`): the day's water (`c.lastDrank`, since the daily pass credits water at once) plus 0.3 L metabolic water, less skin and breath (1 L), sweat at heavy work or scavenging, and stool water, never below about 0.45 L, reduced by dehydration (`c.hyd`); night output by age (0.45 under 40 up to 1.05 past 70: the nocturnal ADH peak and its loss), cold diuresis (mostly outdoors), alcohol (drinking), osmotic diuresis above 10 mmol/L glucose; each drink at the tap (`lhDrink`) is a 300 mL load cleared with a peak at about an hour. **Capacity** (`bbCap`): age, cystitis (`rp.dx.uti` shrinks it), pregnancy (`gaW`), an overactive bladder. **Urge** (`bbUrge`): thresholds at 30/55/80/100% of capacity; leftover urine from a large prostate felt only in part; low for 20 minutes after going. **Pelvic floor** (`bbPf`): women weakened by births (`rp.p`), age past 45, BMI over 30, late pregnancy. **Leaks and accidents** (`bbAccident`, the player's shown by `bbAccShow` when the screen is free: a scene, witnesses in the room, clean up): past capacity, an overactive bladder on urgency, a fright with a full bladder (`fear` rising 15 or more in a minute), loose stool at full urgency, a paraplegic's reflex bladder; they wet the groin record (`g.ur`, `g.fa`), lower hygiene, set `rp.uw`. **Bowel**: food eaten (`c.ate` increases) becomes residue (45 g per 1000 kcal of ration paste) through the small intestine (about six hours) into the colon, with 25 g a day of bacteria and shed cells even when starving; the colon moves content on by `bbTc` (transit slowed by dehydration, bed rest, pregnancy, opioids (`c.drug.morphium`), old age; quickened by dysentery, a diarrhoea episode, periods in the sensitive, fear) with mass movements after waking and meals; form follows transit and hydration, harder the longer it waits in the rectum; urge (`bbBowel`) from rectal volume (loose stool urgent sooner). Gas builds and is passed (`bbWind`: heard in company). **Passing water** (`bbPee`): volume, time from flow (a large prostate: weak stop-start stream and urine left behind; an erection delays it), colour from concentration (pale straw to amber), cloudy and pink with cystitis, sweet with ketones when starving, dark with hepatitis B, burning with cystitis, stinging with gonorrhoea, chlamydia or trichomoniasis; a fresh cystitis is flushed out half the time if she passes water within 45 minutes of vaginal sex. **Opening the bowels** (`bbPoo`): by form: hard (straining 8-18 minutes, part emptied, haemorrhoids, pain), normal, loose and watery (quick, colon too); blood and mucus with dysentery, pale with hepatitis, a fissure from an anal injury tearing and bleeding. Flatmates use the same body (`bbUseNpc`), go when their urge says (`lhPick`: weight from `bbUrgeAll`, more before bed), get up at night when woken (`B.wake`), and away from home use whatever toilet they are near. **The toilet window** (`twOpen(kind)`, `TW`, `twRender`, `twAct`, `twClose`): kinds `TWKIND` (home toilet `wc`, a factory `stall`, the station's `public`, the `clinic`, the cell `bucket`, `outside` in a corner): bladder and bowel bars; pass water, open the bowels, wipe (paper where there is any, a rag, water, a hand, nothing; leaving faecal soiling on the groin record by how well), wash hands (water policy and hours), flush (a dry cistern when the water is off), a pad change, leave; time passes with `step()` (flatmates can knock or walk in at home: `G.pBusy`); outdoors someone may see (Civil Protection: fear, rarely detention); dirty hands lower hygiene (faecal-oral disease rides on it); an unflushed home toilet upsets the flat (`U.wcDirty`). Toilets in places: `LDO.toilet` (lockers, station, CMU via `LPL.tw`), `LDO.corner` (streets, market, plaza, canals, ruins, fence), `LDO.bucket` (the cell). **At a climax** (`bbClimax`, from the masturbation and encounter windows): a full bladder and a weak pelvic floor may leak a little; otherwise a full bladder is felt. Shown: the top bar (Bladder, Bowel), "Right now" (the toilet, and who is in it), the survival panel (bladder in fl oz of capacity, last passed, bowels last opened and form, piles). Units shown to the player are US (`mlOz`, `ozW`). Test `dev/tests/life_bb.js`.
- **Your things: the inventory (the "your things" section, before player intimacy; test `life_inv`):** only the player has things; everyone else keeps the city's counts. State `G.inv` = {`cid`, `seq`, `it` (the things), `eat` (eat rations as they are handed out), `pend` (thefts and inspections not yet noticed)}; built lazily by `invOf(c)` → `invKit(c)` (seeded on the CID: issue clothes worn with dirt `d` and condition `cn`, a bag for about a third, spare underwear and socks, maybe a shirt, vest or coat, a blanket, cup, spoon, soap with uses, two rags, leaflets, sometimes toilet paper, pads or cloths for a woman who bleeds, a photograph (`nt` its text) in the mattress, the intimacy items from `G.pInv` (adults only) in the mattress, or a pocket if the life starts away from home, Lambda leaflets under the floorboard for a Resistance member, sometimes a knife, moonshine, tablets, bandages, a pouch and a can on the kitchen shelf; the ID card in a pocket; `c.meal`, `c.sat`). Catalogue `INV` (kg, litres `L`, `kc` and `keep` days at 20 °C for food, `wat` water in it, `ml` for drinks, `sl` slot and `clo` (ISO 9920) and `pk` pocket litres for clothes, `cap` for the bag, `u` uses, `st` stackable, `ad` adults only, `cs` how hard Civil Protection takes it). A thing's `at`: `worn`, `pk`, `bag` (inside the bag, wherever the bag is: `invWh`), or a home spot in `INVS` (`open` your shelf 60 L in plain sight, `mat` inside the mattress 8 L hide .55, `board` under the floorboard 5 L hide .85, `kit` the kitchen shelf 8 L, food, drink, tools and washing things only). Pocket space is the sum of the worn garments' `pk` (trousers and jacket about 1.5 L); `invFits`, `invMove`, `invWear`/`invOff` (a swap puts the old garment where the new one was), `invAdd` (merges stackables; `invRoom` picks a pocket, the bag, your shelf at home, else your hands, over-full), `invDel` (a bag goes with its contents). In reach (`invReach`): on you, or at home when you are in the flat. Tokens on you stay `c.ag.tok` ("in your sock"); tokens put by at home are `tok` things.
  - **The intimacy counts:** `G.pInv` (condom, lube, jelly, toy, read by the PX and MS screens) is what is in reach; `invSync` (from `lifeTop`, `playerHour`, `lpGo` before and after, after every thing action) turns any change in `G.pInv` since the last sync (`G.pInvX`) into things used up (`invSpend`, from the emptiest) or gained (into a pocket), then sets `G.pInv` to what is in reach now. Tests may set `G.pInv` directly.
  - **Food and hunger:** `distribute` hands the player's share to `invRation` (a paste pouch of 60% of it, a bar of the rest, a can of water; two when the taps are shut); no kcal until eaten. `invEat` (minutes pass; `c.ate`, `ateR` for ration food or `ateO`, `c.sat`, `c.meal`; water in the food goes to `c.drank` and the bladder; a tin without a knife spills 15%; half a melon starts the cut clock) and `invDrink` (a can: `c.drank`, `hyd`, thirst, a bladder bolus; moonshine through `useDrug`). Hunger for the player is `invHungerV`: a deep part from the 3-day intake `i3` (up to 55, plus BMI and gut) and a meal part rising 6 an hour after a meal, less what is still in the stomach (`c.sat`, emptied 180 kcal an hour); `updatePsyche` uses it for the player. Spoilage `sp` grows each hour by 2^((T−20)/10)/(keep·24) (T 27 °C on you, the flat's indoor temperature at home); words by `invSpoilW` (bread stale then mouldy). Eating spoiled food (or the risky kinds) may set `c.fp` (`invPoison`: onset 1-10 h, 18-60 h long): cramps, fatigue, fluid loss, vomiting, and `bbOf(c).dia` so the bowel runs loose.
  - **Clothes:** `invHour` (from `playerHour`) soils worn clothes by `INVDR` per hour × work (factory, canal, sanitation, scavenging) × sweat, wears them, wets them in rain (`invRain(t)`: seeded by day, about two days in five; jacket and coat take it first; snow half) and in canal work, dries them on the body (faster indoors) or at home (open and kitchen dry with the flat's warmth; hidden places hardly, and go musty), and spoils food. Warmth: `invClo` (worn clo, wet keeps a third, threadbare 75%), `invBlk` (blankets over you asleep at home), `invIns` = 0.15 + 0.75 × clo replaces the city's fixed 0.7/0.9 insulation term in the physiology for the player, and wet clothes (`invWetOn` > .35) count as wet. `invNeed` (clo needed: (27 − T)/(7.5 × met), met .8 asleep, 2 working or walking, 1.2 otherwise) − what you have = `invCold`: over .5 it tires you (more asleep), lowers mood, burns energy shivering, shows a Cold chip and once in 12 h a line. Dirty clothes against the skin lower hygiene; lice (`bodyCityDaily`) read `invLiceHy` (hygiene less the dirtiest skin layer's dirt past 40). `invDress` ("Change your clothes") puts on the cleanest dry alternative for each skin layer (lice ×.7 with a full change), `lhUnder` needs a cleaner dry pair, `lhClothes` washes everything dirty that is off your back at home (`invLaundry`: soap one use per two things, cleaner with open water, all wet on the shelf to dry). An accident (`bbAccident` → `invSoil`) soaks the underwear, the trousers if large, the socks.
  - **Using things up:** `lpWash`/`lhWash` use a soap (without: two thirds; the lockers' shower has a sliver); the toilet's paper option (`twPaper`) is the place's own away from home, else your roll (1 wipe, 3 after the bowels) or a leaflet; a rag must be clean (`twRag`) and is soiled after; `lhPad` uses a pad, a clean dry cloth, a rag, paper, or nothing (the underwear soils); a period unchanged for six hours soils the underwear hourly; `lhWound` uses a bandage (infection ×.8 more), a clean rag, or a strip of your vest or shirt; `invPill` (pain down 45% up to 35 for 4 h, half back after; more than eight in 24 h injures the liver), `invAbx` (each dose: wound infection ×.78, cystitis down; six doses treat dysentery, ten clear chlamydia, gonorrhoea, syphilis; course of 14).
  - **Getting things:** the market (`trade` → `invTrade` for the player: an hour there may bring a trade, weighted by need: food by hunger, soap if none, pads, dressings if hurt, tablets if in pain, antibiotics for an infection, a coat in the cold, a bag, and for adults condoms, lubricant, a toy, moonshine; priced in tokens), scavenging (`invScav`: scraps of food, sometimes tokens, now and then a find: a tin, rags, leaflets, soap, a dressing, a knife, a cup, a coat, a bag, a stranger's photograph, a Lambda leaflet), the clinic (`invClinic`). Giving (`invGive` to people in the same room at home or known people here): food is eaten by them and liked in proportion to their hunger; `lhTalk` share gives part of your smallest food, and "ask for food" gives you a `piece`.
  - **Flatmates (`invTheft`, hourly):** each flatmate at home and awake may take something with probability .0012 × hunger × low conformity × low empathy × how they feel about you; from the kitchen shelf always, from your room only when you are not in it awake (a door that is missing or a blanket makes it easier; a roommate twice as likely); food most, tokens (half the stash), drink, other things little; hidden places rarely. You notice when you are home and awake (`invNotice`), sometimes with a clue (your feeling for them falls).
  - **Civil Protection:** a stop on a walk (`invStopMaybe` from `lpGo`: at the scanner gates into or out of the Nexus and the plaza 5%, elsewhere 1.2%, × the alert level, × 2.5 after curfew; `G.pNoStop` turns it off for tests): `invStop` turns out your pockets and bag; contraband and black-market food are taken (pockets 85%, bag 97%), a pile of tokens is "fined"; no ID card means detention by alert level or a baton; Resistance material means detention, a knife half the time, smaller things a jab of the baton. Inspections of the flat (`invInspectMaybe`, about once in 70 days when stable, far more under unrest; mostly by day): what is in the open is found, the mattress half the time, the board rarely; bad finds mean detention if you are home, else `G.pHunt` (they wait for you at the flat or pick you up at a stop). Events go to `G.pEv` and show (`invEvShow`, a `luEvent`) when the screen is free.
  - **Screens:** the Inventory tab (`vInv`, route `#inv`, fifth in the nav): carrying (pocket and bag bars, load, warmth in clo at the temperature), wearing, pockets (tokens first), the bag, a link to your room's storage at home, and the ration choice (keep or eat at once). In your room (Rooms lens) a switch "In the room | Your things": `invStoreH` (Change your clothes when there is something cleaner; each home spot with its space; what is on you). The kitchen shows your corner of the shelf (`invKitH`). Tapping a thing (`data-inv`) opens `invSheet`: what it is, where, weight, size, state, how long it keeps, and its actions (`invActs`: eat, eat half, drink, a tablet, a dose, dress a wound, look, read, wear, take off, move to each place with room, give to someone here, get rid of it); tokens have their own sheet (`invTokSheet`: hide half at home, take a stash back, give one). Home actions added: Eat something (kitchen), Change your clothes, Look at your photograph; "Your things" opens the storage. Right now suggests eating when hungry with food to hand, and putting on a coat or jacket when cold. Lengths in qt, weights in oz/lb, temperatures in °F.
  - **Gotchas:** everything is guarded by `isPlayer(c) && G.inv` or `invOf(c)`, so the dispatcher's city is unchanged. Under 18 nothing marked `ad` is created, shown or offered. `lcBegin` clears `G.inv` so a new life gets its own kit.
- **Runtime:** `LSPEEDS` (half the dispatcher's) in the tick loop. `lifeHour` hands the player to `playerHour`: the chosen `G.pAct` (or bed if too ill; the place's idle activity if `lifeCan` says the choice is not possible now: work outside the shift, the market outside 17:00–02:00 or without tokens), `setAct` + `doAct`, calories burned `bmr/24 × lifeMET(act)` into `c._burn`, then `lifeAlerts` (each slows time to real and toasts: ration due and not queued, curfew coming while out, hunger, thirst, exhaustion, pain, failing health, detained, hurt, ill). `daily()` starts with `lifeDayStart` (yesterday's ledger into `c._led` and `G.pHist`; `c._burnDay` becomes the day's need in `tdee`). `hourly()` runs `autoDispatch` (nearest free units, the gentlest allowed posture) and `lifeCheck` (`lifeOver` on death or leaving).
- **Intimacy as the player chooses it (`PX`, the "intimacy as you choose it" section):** `pxStart(kind, other, opts)` with kind "solo", "partner" or "client" opens a minute-by-minute session. Each minute (`pxMinute`, which also runs `step()`): the chosen act (`pxActs`: what both anatomies allow, limited to the agreed acts for a client), pace, `spit`, condom; erection for the penetrating partner (`andOf().ef`, arousal, pain, fear; without it touch still arouses but there is no penetration); arousal per person (`pxStim` × desire, stress, pain, low desire, premature/delayed ejaculation); lubrication and pain for the penetrated (vaginal: arousal × oestrogen; anal: none) → pain events and later tears (`addInjury` "laceration", site vagina/anus); climax (anorgasmia may hold it off), ejaculation and where (condom, pulled out, late pulling out, inside, mouth) per the player's `finish` choice or the other's response to `ask`; refractory period; breakage (about 1 in 100 acts). The other person's comfort `cf` follows their preferences (`kv`), pain and pace; below .3 they ask to stop the act, below .12 (or exhausted, or a client finished) the session ends. A client may push for an extra act for more tokens (agree or refuse). `pxEnd` passes infections (`sxSti`), semen (`spermIn`), tears, satisfaction (`sxQAdd`), feelings, payment (stiffing, an angry client), and writes records with a `sim` (phases, orgasms, pain events) into both files. Partner: `pxAsk` (their yes depends on desire, satisfaction, fatigue, pain, sleep, a new baby) and `pxBeAsked` from `playerHour` in the evening. Sex work: the "street" activity (`LACT.street`, illegal like the market) and `pxClientHour` each hour (offer `PX_OFFER`: wanted acts from the client's preferences, tokens by acts, attractiveness and uniform, condom stance; agree, ask for more, condom only, turn away). Inventory `G.pInv.condom` (market, CMU). Test: `dev/tests/life_px.js`.
- **Masturbation (`MS`, the "masturbation, simulated" section, after PX):** the "Masturbate" button calls `msStart()` (adults only). **Setup:** place (`MSPL`, offered by `msPlaces(p)` for the location `msLoc(p)` the player is in: **home** (bed, under the blanket: a walk-in may not notice; the washroom: people knock; the block's own two places from `MSBLK`, the basement laundry, the boiler room, the dead lift, the drying loft, an empty flat, the cellar shelter, dealt so that every block has a different pair (`MSBP`, `msBlockSpots`); the stairwell, the roof, the courtyard, the back alley, the train, the plaza); the **streets** when out in the residential sector (alley, courtyard, a burnt-out shopfront, stairwell); **Factory 3** at work or out there (toilet stall, storeroom, locker room, under the conveyor gantry, loading dock); the **canals** (pump house, under the bridge, a drainage culvert); the **station** (train, plaza, station toilets past the scanner, the end of the platform, the derelict waiting room); the **Nexus** (a monitored washroom, the records stairwell); the **outlands** (a ruined house, the long grass by the fence); **custody** (the cot, the corner out of the slot's view, under the thin blanket). Each place has `k` private/hidden/public/cell, `pass` and `who` (block: neighbours; job: workmates; else anyone, `msPasser`), `see`, `hear` (machine noise or water covers sound, a stairwell or lift shaft rings), `cp` and `cpx` (a patrol or a scanner and how it catches you), `cold` (below zero: warm, which helps a little), `hide`, `door`, `gd` (how often a guard looks in), `walk` minutes, `day` (not after curfew), `out` (curfew applies), allowed `pos` (keys of `MSPO`), a description `x` shown at setup and the footsteps line `step`; `rock` for the train), position and clothes (see the next item), lubricant (`MSLU`: dose and per-minute retention: spit, ration-bar grease, water-based lubricant `G.pInv.lube`, petroleum jelly `G.pInv.jelly`), fantasy (`msFants`: nothing, the partner, adults from the records, an adult from the block, a memory; never under 18, never an attacker), washing (home only). Notes: soreness left from last time (`R.msSore`, healing with a 1.2-day time constant), days since he last ejaculated, owning the toy. Sandbox starts with lubricant, jelly and the toy; otherwise the toy is traded (4 tokens), jelly comes from the CMU, lubricant is traded (2 tokens). **Each person's map** `msMap(c)` (`c.rp.msm`: spot/motion/pressure/speed or focus/grip/stroke/speed, the other hand, sensitivity, `build` = wants it firmer and faster near the edge, `multi` = can go on to more orgasms, about 45%); `msTgt` is what the body wants now (firmer near the edge for `build`; after her orgasm through the hood and lighter); the map drifts one step now and then over sessions; `m.xp` is what has been learned (✓). **Each minute** (`msMinute(dt, live)`, dt a fraction in real time): focus and intrusions (despair, fear, people near, the fantasy; unwanted memories from `p.trauma` and assault history raise an event), lubrication decay and her wetness (arousal, oestrogen, menopause, ovulation, alcohol), stimulation by fit (men × erection from `andOf().ef`, pain, alcohol, stimulants, cold, refractory; × premature/delayed ejaculation; women × 0.8 per orgasm already had), `k` from desire, stress, focus, low desire, position, overstimulation, alcohol, opioids, tiredness, hunger, cold, cycle and staying quiet; "too much" and chafing; edging; noise (`M.noise`, ×0.35 when quiet). Calibrated so own technique takes about 6–11 min (women) and 5–11 (men). Orgasm: women contract 3–12 times (shown in the view by `msPulse` alternating a pre-lit "contraction" picture every 0.8 s), then go on if `multi`, else it is too sensitive; anorgasmia and opioids can hold at the edge; men ejaculate from `andLive` and a refractory period starts. After an orgasm at night in bed and tired, sleep may come. **Interruptions** (`msEv`: the clock stops until answered, `msAnswer`): footsteps outside (stop / cover up and wait / keep going quietly; then maybe seen by an adult passer-by, `msSeen`: looks away, shouts, or reports: Civil Protection may come), Civil Protection (stop: arrested, `detain(p, "Public indecency")`), a knock on the washroom door (wait / ignore: they may open it / let them in), a partner walking in (explain / ask to leave / invite: they decide by desire, closeness, tiredness, pain; yes ends the session and starts a partner session (`pxStart`) with her arousal carried over), family walking in, a guard at the cell slot, an unwanted memory (think of something else / breathe / stop). Being out after curfew is a violation; a report without arrest is a violation. "Let your body lead" (`msAuto`): each minute the hand moves toward what the body wants, surely for someone who knows their body (`know` from sessions and learning), by trial otherwise; eases off when too much, wets the fingers when chafing. **Afterwards** (`msEnd`): record (where, who in the fantasy), chafing and soreness carried, objects (`objHarm`), cystitis from unwashed hands inside, bacterial vaginosis from oils inside, the face-down habit for men (`R.msPr`; past 8 sessions it raises `sdOf().de`: delayed ejaculation with a partner), being seen, arrest or report, mood, eased cramps, shame (more if seen, in public, or thinking of someone other than the partner), loneliness, sleep, clean-up. **The view** (`msView`, `msLook`): her lips at rest, partly held apart (lips, direct touch) or fully (fingers inside, an object: the file's parted pose), the hood drawn back for direct touch, the clitoris drawing in at the plateau, spit or lubricant shining (new `gynVulva` options `o.ms` = {open, hoodB, ret, wetX, sq}); his foreskin drawn back for the glans or half way on full strokes (`EXTV.fsk`, read in `andPenisGeo`), erection from the session, pre-ejaculate and the testes drawing up from arousal; at his orgasm the ejaculation simulation plays in the window (`msEjView`: `EJV`, `rpSvg(c, "ext")`, `ejStart`, as a demonstration since the session counts his stores; the file's controls are hidden there; `ejDom` and the afterwards step now take the pane that holds the canvases). The view is kept in `M.vEl` (patched around via `data-mon`), keyed on stage and the look, sized from its viewBox, pinned with the meters. Time: "1 minute", "Keep going" (a minute every 4 s), "Real time". Tests: `dev/tests/life_ms.js`, `dev/tests/life_ms2.js`.
- **The session window, and the mind (`msRender`, `msMood`, `msWants`, `msThought`, `msThink`, before `msStart`):** layout: header (place, minutes, position/clothes/lubricant chips), the pinned `.msg` (arousal bar with stage name, slim meters, facts; the view), an interruption card (its choices go into the bottom bar), the `.msnow` card (latest happening, Feeling, Wanting, the current thought, toggles for body lead, quiet and Thoughts), three tabs (`M.tab`: hands or hands-free controls with speed and wetting; position and clothes; other hand and objects; inactive tabs are rendered `hidden` so their buttons stay in the DOM), the log (`.mslog`, 40 lines, thoughts in italics), and the sticky `.msbar` (1 minute, keep going, real time; ease off, refocus, stop). `msMood(M)` is pure (computed at render) from events, the afterglow, being seen, too much, chafing, edging, near the edge, focus, noise where one could be found, fit (`M.fq`, stored each minute), arousal and despair; it returns text and a tone. Each whole minute and at turning points `msThink` sets `M.wants` (`msWants`: per technique key where the hand differs from `msTgt`, allowed by the clothes; exact if learned or by chance of self-knowledge, else only a direction or "something different"; plus the other hand they like, wetter when chafing, their own hands-free way if the place has it, a hand under the cloth, to be quieter; starts early when it is not building; up to 4) and a thought (`msThought`, always on; there is no switch). The inner voice: first person, as the person would think it. Level `msLvOf` (-1 after; 0 at rest; 1 stirring; 2 aroused; 3 close; 4 at the edge) sets the register: whole sentences, then shorter and cruder, then fragments ending in dashes with a single fragment sometimes repeated, then barely words. Voices: urgent (`urg`: too much, chafing, edging, frustration when the fit `M.fq` is poor, too loud where one could be found, a wandering mind at low levels; several variants per level), the want (`msWantSay`: each `M.wants` entry phrased per level, vague wants as "more" or "something's not right"), the body (wetness `M.slickUI`, cream, soaked underwear, erection `M.lastErect`, pre-ejaculate, a good fit, the heart), the fantasy (the person by name and sex, partner or not, guilt about a partner if conforming; crude at level 2 and up; a memory; "don't think"), the place and state (machine running or stopped, the tap's flow, thigh pressing, cold, warmth, the taken family's mattress, the mirror, the risk by place kind, hidden under clothes, not enough through cloth, drink, tiredness, hunger, despair, hope). Events (`msEv` calls `msThink(M, true)`), the moment of coming, the minutes after (more or too sensitive) and after the session (afterglow, shame, being seen, arrest) have their own lines. Composition: weighted choice (urgent 5, want 3.5, fantasy 3 when aroused, body 2 (0 while it hurts), place 1 to 1.6), no fragment said in the last 14, one or two sentences at rest, three fragments when close. `msThink` gaps: 4, 2.5, 1.6, 1, 1 minutes by level (±25%), at once on a new level, a new want after part of the gap, or an event; never the same thought twice running. Tapping a want (`data-ms="want"`) applies it and logs "You give in to it". The current thought is shown large in `.msnow`. The setup, after and done screens use the same cards; the done screen lists `M.out`. Test `dev/tests/ms_ui.js`.
- **Sounds (`msSounds`, `msVoc`, before `msStart`):** each slice (and on any action, an event, coming and spitting via `M.sfx`) builds `M.snd`: sources {k, n, d, L, own}: breath (by level, held when edging or listening, through the nose when quiet), voice (by level and fit, scaled by the person's `m.voc` from `msVoc`: seeded, women a little higher, courage up, conformity down; pain, chafing and frustration have their own; the fantasy person's name when vocal and close; quiet multiplies by .3, but at level 3+ it leaks (logged once) and a climax is muffled; the climax level is 45 + 45·voc), touch (her: wetness, fingers or object inside, churned cream, oils; him: lubricant, speed, grip, foreskin, the testes slapping on fast full strokes standing; cloth rustle; hands-free: the surface by firmness, squeeze, water), furniture (`po.noise`, the bed or cot), blanket or clothes, the body (a growling stomach when hungry, a spit), background (the running machine or water, shown only) and the heartbeat (only the player). Levels are rough decibels summed as energy into `M.noise` (0–100; this replaced the old arousal formula and feeds every detection check). `M.mask` (covered by a running machine or water, uncovered when the machine stops, carried by stairwells) and `M.hearT` (who could hear, by audibility × the place's hear factor) are shown in the Sounds card (`.mssnd`).
- **Speech (`sxUtter`, `msSpeak`, `SXVOL`, `SXVOLL`, `sxLine`, `sxBubble`, before `msStart`):** a person's spoken line this minute, separate from thought. Chance per minute by level [.03, .14, .38, .62, .85] × (.25 + .95·voc) × quiet .6 × with someone 1.25 × boldness (a climax always; pain often); volume 0–4 (whispered, under the breath, aloud, loud, crying out; levels 25/32/50/64/80) from level, voc, boldness, conformity, quiet (at most under the breath below level 3), risk and coming. Content: a cry at the climax (muffled when quiet), pain, too much, otherwise sounds by level and sex, words by chance (more with arousal, voc and a partner): alone to themselves (and a fantasy name); with someone by nature (caring, dominant, submissive, detached or a client, rough, bold or defiant dirty lines, "I'm close"). Alone: `msSpeak` each slice and at the climax; `M.say` feeds the voice in `msSounds`; events can draw a whispered "Shit.". Logged as `«volume»text` or `«volume|Name»text`, drawn by `sxLine` (speech in amber, the partner in green, thoughts in lilac) and as bubbles in the panel.
- **Encounters on the shared window and mind (`pxMind`, `pxThought`, `pxWantsOf`, `pxReqSay`, `pxQuestion`, `pxAnswer`, `pxSayOpts`, `pxSay`, `pxSounds`, `pxMood`, `sxLook`, `sxViewEl`, new `pxRender`):** the PX engine (acts, pace, spit, condom, finishing, consent through the partner's comfort `cf`, clients' extra demands) is unchanged underneath; after each minute `pxMind` gives each person a thought (`pxThought`: the act as each feels it, the other as seen and heard, pain, the body, the risk of a child, love, a client's indifference or fear, and their kinks via `msKinkSay` with the real partner; the player's are logged, the partner's kept in `S[cid].th`), a spoken line (`sxUtter`; near the end the partner sometimes says the start of their thought), the player's wants (`pxWantsOf`: pace by pain, roughness or being close; a more stimulating act they like; wetter; longings), the partner's request (`P.req`, phrased by nature in `pxReqSay`; doing it raises their comfort and arousal, refusing or letting it lapse lowers comfort) and question (`P.q`: where to finish, a check-in, what to do, tell me you want it, do you like that; answered with `pxAnswer`). The player can speak (`pxSayOpts`/`pxSay`); the partner replies by state and nature. `pxSounds` lists both people's breath and voice and the act's own sounds, with who could hear. The window (`#pxbox`, sharing the solo styles through `:is(#msbox,#pxbox)`) shows both people's genitals (`sxViewEl`, the lit close view without the fluid field, refused under 18, his drawn erection following his actual erection), your meters and their visible cues, the bubbles, your thought, feeling and wants, the requests and questions, the sounds, tabs (what you do, protection, say something), the log and the bottom bar. Test `dev/tests/ms_px.js`.
- **Personality and kinks (`msWho`, `MSFET`, `msKinkSay`, `msKinkWants`):** `msWho(M)` caches the traits (conformity, courage, temper, empathy, resilience) and `kinkOf(p)` (interests by strength, role dom/sub/switch (a switch picks a side each time), fetish). `msKinkSay` gives weighted lines by level for each interest of strength (domsub, bondage, impact read from the role; rough; public, by whether the place is risky; the fetish; toys; anal; oral with the fantasy person; group; role-play) and for each marked trait (conformist shame, defiance, volatile frustration, even patience, caring tenderness, detachment, fragile despair, resilience); in `msThought` this voice weighs as its strongest line. Every voice's weight is now spread over its lines, so a voice with many lines does not crowd out others. `msKinkWants` adds up to two wants by strength: doable (rougher, a finger in the anus or on the prostate, an object, applied by tapping; `k:"obj"` sets the object and site) and longings (`x:1`, shown as solid lilac chips, not tappable, not voiced by `msWantSay`). Technique wants keep the first three places. A liking for risk speeds arousal by up to 12% in places that are not home. Test `dev/tests/ms_sound.js`.
- **The life-mode windows (`luStrip`, `LUSC`, `luSceneW`, `luPulse`, `luHeart`, `luMeters`, `luFeed`, `luFeedPin`, `luTake`, `luEvDef`, `luAmbSet`, `luAmbStop`, `luBuzz`, then `msRender` and `pxRender`):** both windows add `lifeui` to `.sheet` (removed by `closeModal`, which also stops room sound) and set `--ar` (edge vignette). Styles in the CSS block "life mode" (palette variables `--l*`, serif `--lserif`). `luStrip(scene, state)` draws one of about 25 scenes (places map through `LUSC`; encounters through `luSceneW(P.where)`), reacting to night, a machine running (`vib`), water, a threat (cold flash, the cell slot, a torch), cold, warmth and arousal; animations are CSS (flicker, shake, rising steam, falling water, passing lights, a sweeping camera) and stop under reduced motion. `luHeart` = stage name, heart rate, `luPulse` (an ECG-like trace scrolling at 60/hr seconds per beat, taller and warmer with arousal) and the arousal bar with the 80% and 95% marks. `luMeters` shows only relevant meters, lit (▲▼) when changed by 4 or more since the last whole minute (`M.mPrev`, `P.mPrev`). `luFeed` renders the log oldest-first with minute separators, narration (centred; cold for Civil Protection and guards, hot for coming, warm for alarms), thoughts (serif lilac), speech bubbles (right for the player, left for the partner, sized by volume) and inline extra blocks (encounter questions, requests, a client's offer); entries since the last render (`logN`/`seenN`) fade in, new speech is revealed; `luFeedPin` keeps it scrolled to the newest unless the player has scrolled up, and after every render calls `luStick(1)`: the pulse panel (`.luhero`, sticky) folds once it has been carried past its pinning point by at least the height it would give up (measured once per render with the class on and off, `sh._lud`); folded (`.lustuck` on `.sheet`) the trace is 14px tall, the picture is at half size (`--luk`, a factor inside the picture's `max-width`), facts and cues hide, and the height given up stays as margin under it (`--lud`), so nothing below moves and the state cannot flicker; the scroll listener is added once per sheet. The two-picture encounter panel (`.two`) is not sticky and never folds. Interruptions render as `luTake` over everything; when the session was in live mode (`keepWas === 2`) `msEv` starts a nine-second timer (`M.evT`, `M.evAt`; a draining bar), after which `luEvDef` answers (cover, ignore, keep, breathe, stop, or say nothing / ask them to leave). Setup is three steps (`M.step`, all three rendered with only one visible) with a summary; `R.msLast` (place, position, clothes, lubricant, fantasy, saved at Begin) drives "Like last time". The picture stays optional (`M.view`, `P.view`, both now default off; the button toggles). Room sound (`G.luAmb`): one looping brown-noise buffer through a filter and a low hum, set per scene by `luAmbK`. `luBuzz` vibrates where supported (the climax, an interruption). Test `dev/tests/ms_look.js`.
- **Positions and clothes in a session (`MSPO`, `MSDR`, after `MSL`):** every place lists its positions in `MSPL[k].pos`: the plain ones (lying, side, sitting, standing, face down) and the place's own, which use what is there. `MSPO[k]` = {`n`, `b` the body's posture (lying/side/sitting/standing/kneel/prone: drives pooling, runs, drips, where semen lands, whether he can let spit fall: `msB`), `hf` hands free (`grind` against `on` = {`firm`, `n`, `soak`}: a pillow, the rolled blanket, a banister, a crate's corner, the counter's edge, a rafter, the cot's frame, a running machine; `squeeze`: thighs pressed together, women only; `water`: the tap), `m` a man's variant (`null`: not for men), `f0` not for women, `dr` the clothes it allows, `see` (how easily a passer-by notices), `watch` (you see them first: cheaper to stop or cover), `cpM`, `warm`/`cold` (beside the skin), `vib` (`a`, `cyc` minutes running/stopped, texts: the laundry machine's spin, the conveyor line, the turbine), `noise` (creaking lift car, bunk), `burn` (bare hot pipe: a small burn injury on bare skin, never through trousers), `splinter` (rough wood when grinding bare), `mirror` (adds with `m.vis`), `sad` (the taken family's mattress: focus and shame), `legs`, `deep` (knees up: fingers reach the front wall), `soap` (the basin: soap lather as a lubricant, which stings and dries), `k`}. `msPoOf(k, f)` merges a man's variant; `msPosOK`; `msHF(M)`. Hands free, `msHFst` gives stimulation, overstimulation and friction: the person's own way (`msTr`: `m.way` hand/prone/grind/squeeze/water from Hite 1976 and Kinsey 1953; `m.sq` how readily she comes from thigh pressure; `m.vis`) fits best, a near way well, a new one less, improving with practice (`m.xp["hf:<way>"]`, `msWayFit`); grinding adds the surface's firmness (face down +1) to the pressure; a machine adds its shaking when running (`M.vOn`, cycled by `msEnv`) and numbs if pressed hard; the train's jolts add a little; the tap's pressure wanders (`M.envQ`) and too close is too much. **Clothes** `MSDR[M.dress]`: undressed, trousers and underwear round the knees, out through the fly (men: the root held, `root`, no testes), underwear pulled aside (women), a hand inside the underwear, through the underwear, through the trousers; fields `fab` (cloth between hand and skin; a trouser pocket's lining counts .45: `msFab`), `cov` (hidden from passers-by: `msVis`, report and patrol chances fall, a walk-in may not notice), `legs` (fingers inside go less deep), `room` (a waistband: short strokes only, fast fits less), `dec` (minutes to be decent: stopping or covering up when someone comes), `warm` (keeps the place's cold off: `msCold`), `lube` (nothing can be put on through cloth), `gus` (the underwear's share against the skin: it soaks up her wetness and his pre-ejaculate and semen into `M.cl`, `msSink`, `msClAdd`). Through cloth only the clitoris through the hood and the lips, or short strokes and the glans for him (`msAllow`, which also limits the other hand and objects; `msFix` keeps all choices possible when place, position or clothes change; `msDef` picks the clothes a place suggests). Stimulation through cloth is softened (women ×(1 − .38·fab), men ×(1 − .5·fab)), overstimulation more so, and the cloth rubs a little. **Afterwards** `msClOut`: damp or soaked underwear, cream in the gusset, semen in the underwear (about 72% of it; the rest on the glans and in the hair), a dark patch through the trousers past about 3 mL (someone may notice it out of doors), hygiene and damp skin (`ghOf().sw`, her `dc`), `R.msCl`; burns and splinters, soap irritation (`irr`), rinsing under the tap. The picture (`msLook`): through cloth or hands free nothing parts the lips or draws the foreskin back; under the tap her fingers hold the lips apart and the hood back; trousers at the knees keep the lips from opening far. The clothes themselves are not drawn (the user asked not to, for now); under clothes a caption says so. The window offers the place's positions and the clothes at setup and mid-way ("Shift position or clothes", `data-ms="mv"`), and hands-free controls (pressure, rhythm, her hips' motion). New fluid kinds `water` (from the tap: washes off what it falls on, an oil hardly, and runs away) and `soap` (lather, with froth). Test: `dev/tests/ms_ways.js`.
- **What lies wet (`msWet`, section "what lies wet on the skin during a session", before the masturbation module), second version:** true to scale (19 view units = 1 cm; `W.sc` cm per body unit, captured from the drawn view by `msGeo`, with fallbacks). Patches `W.P` {id, sd seed, u, v, k, w water mL, nv non-volatile mL, w0 water ever added, A area cm², el, ang, sh glob|film|strand, fr froth, tk tack, len}; runs `W.R` {id, sd, k, ml, live, pts [u, v, wet]}; hand reservoirs `H` (main) and `H2` (the other hand). Kinds `MSK` (spit, own, cream, skene, pre, lube, jelly, grease, semen) with water fraction `wat`, `run`, slickness `sl`, humectant `hum` (glycerin keeps a lubricant tacky), flaking `flk`, `oil` (no evaporation), holding film `hold` (µm), puddle depth `gl` (mm), colours `col`/`dcol`, material thickness `th`. `msAdd` merges only into the nearest same-kind patch within .35 of its radius (centre moves ≤ .05), a glob's area follows its volume (puddle depth), a film's is capped by what the hand could spread. Each slice (`msWet(M, dt)`, real time passes fractions): her transudate (30% out at the opening, 70% to `pool`), fingers inside bring pooled fluid out and churn it into cream (`msMuc` by cycle phase), her fingers dip into her own fluid and bring it up (logged once), the hand picks up (`msTake`) and lays back films that spread with rubbing time along the motion (`msMot`), the palm smears thin fluid round about, the mucosa (`msMuco`) does not dry (spit becomes her own fluid, a lubricant is carried away, half-life 45 min), evaporation per area `E = 5 µm/min × max(1, 52/R_mm)` × shelter (blanket .2, cold 1.4, hair 1.5, worked by the hand 2.5-4); tack from the dried share of the water (`msSmooth`), glycerin keeps lubricant tacky; runs spawn once ≥ .01 mL has gathered past the holding film, continue from their tail, leave a trail that dries. `msSlick` sets `lubeAmt` (thickness where the hand works + the fingers' load + his penis film in the stroke), `tackA` (area-weighted, felt more when little slick is left: adds friction, logs once, the body re-spits), `wetA`, `penWet`, `preSlick`, totals and a perceptual signature `sig`. **His penis film** (`msPen`, `msPenGeo`, `W.pf`): 12 rings root→tip with areas from `andPenisGeo`, per kind; pre-ejaculate from `msPreV` (per man, log-normal from `maleGenes2().preE`: median about .09 mL per 10 min on the plateau, a tail to several mL), on the plateau with pulses as arousal climbs, refilled with time since he came, emptying as it goes; into the space under a long foreskin first (`sac`) or a drop at the tip (`bead`); the stroke (`msReach`) wipes the drop into the glans rings and diffuses the film along the shaft (slower with a foreskin that slides with the hand), ridges at the stroke's ends, froth; the hand shares; gravity drains it toward the root (erect, lying/sitting) or off the tip; undisturbed drops become rivulets; drying slower under the fist or a covering foreskin. `msPenOut` hands the picture coverage, thickness, kind, froth and glaze per ring, the drop, the sac and rivulets (EXTV.pf). **Spit:** per-person saliva (`msSal`: flow, stringiness, foam, cloudiness, aim habit), the mouth's free saliva (`msMouth`, refilled by flow; less when thirsty, afraid, on opioids, drunk); `msSpitDose` = free saliva + what is worked up for a quarter minute (stimulated flow) — repeated spits shrink and come thick and frothy; `msApply(M, k, ml, "hand"|"drool")`: into the hand (fingertips hold about .35 mL, a palm 1.2; the excess drips on the way: lying back onto the mons/belly, standing below), a dab where the fingers first touch, the rest worked in; `msDrool` (men sitting or standing): aimed at the penis on the drawn geometry, error growing with height, speed, drink and standing; the part overlapping the outline lands on it (a share slides off its side), the rest lands where it falls (belly, pubic hair, scrotum, thigh, floor), with a tail strand and satellite drops; msWhere names the place. **After:** clean-up for everyone (`msClean`: hand, rag, wash 5 min with water by policy, leave), his semen placed by position (`msSemen`), what is left saved on the person (`msKeep` → `c.gh.msr`, ≤ 16 patches, 6 runs, the penis rings), aged in closed form (`msResAt`: by kind, covered or open, hair; jelly wears off over hours; mucosa clears; flaking and shedding of crusts) and cleared by a wash after it (`gh.w`) or after 3-4 days; drawn in the file's views (`msResMS` for her/his skin through gynVulva's MSo, `msResPen` through andShow N.pf, time in steps `MSRB` so the lit picture is reused) and described (`msResText` in ghText). **Renderer:** `wetPaint` (seeded outlines `blobPts`/`blobAt`, placed straight into view coordinates with no element transforms, so patterns and gradients tile at true scale and `hfBox` can bound every filtered group; relative darkening of wet skin (translucent black, more on darker skin) under a feathered group; clear fluids show only by their shine; material: drops and puddles with the height profile of liquid by size (`lgr`: a spherical cap up to about 5 mm across, wider a flat top whose rim rolls off over about the capillary length), films flat with feathered base fills (`mtF`, blurred `h2`) and fine low streaks along the motion (sm*: 25-40 streaks per 15-23-unit tile at ≤ .3), beading for drying edges, hair and oils; a drop on hair hangs as beads among the hairs; tacky dull, dried a matte glaze with a rim and flakes; cream a crisp translucent coat, paste with lumps only where it gathered, tapered smears, one uneven matte collar round the opening when churned (thickest at the fourchette, lumps and ribbons there), strings when the lips are apart; spit froth dense and white at the drop's top; strands slack with two bends, tapered and beaded; semen translucent off-white, once liquefied (residue, `liq`) thin and faintly yellow; jelly a feathered body (`fgr`) with drag ridges, wearing to dull holes as it goes (`left`); flakes as thin irregular polygons on the dried rim; runs smoothed (`crS`, Catmull-Rom with a seeded meander), widths from volume (0.4 mL about 5 mm), fading behind as they dry (a gradient mask), a bright edge toward the lamp, a head drop sized from what still runs; pools only in hollows (`basin`: her fossa and fourchette, the groove at the anus, the cleft; his groin creases, root and scrotum, navel), toward the downhill side (`Wt.g`), elsewhere a meniscus line on the downhill edge (`edgeD`)); her call masks cream on the lining softly (blurred mask `wfm`) and is drawn after the hood, the anus and the conditions (`wpF`; unlit it is lifted with the other fluids, `wpU`); his call clips everything outside the penis outline (`npn`) and exports the geometry (o.info.geo). The penis film is drawn as one gradient along the axis (`${id}pfg*`, stops to two decimals; darkening .16 per covered ring, deeper and redder on the glans), a sheen line toward the lamp over the wet rings, on a wet glans a bright band and a meniscus at the corona, streaks in the stroke, end ridges (none for residue), the drop at the opening true to scale with a dome material (`pfb`), rivulets. hfShade: where fluid lies (material blue) the skin's fine relief is levelled; height is added only above about 150 µm (blue > 60), so a thin film changes the gloss without showing an edge; the highlight is one lobe sharpened by the amount of fluid plus a narrow wet lobe (no veil over flat film); the exam lamp keeps blue as plain wetness (`EX` skips the fluid terms); dry skin is unchanged. The lighting rasters now carry `<pattern>`. Relit when the fluid's signature changes (`sig`: per kind a thickness class, tack, drying, froth and shape by area; the patch count; run heads and lengths; the penis rings in full with the drop, sac, rivulets and reach), at most every 3 s (8 s in real time); a picture built before lighting was ready is rebuilt once it is (`hfOn()` is in the key, and the first finished raster re-renders the session). **Review round (v120):** `msTake` scales `w0` so only evaporation counts as drying (on the lining `w0` follows `w`); a film never shrinks when another merges into it; the vagina holds about 1 + 3×`cap` mL, the rest coming out at the opening (into the bed face down) and some draining with gravity; the pulse of pre-ejaculate as arousal climbs uses a smoothed rate per minute (`W.dAr`); the drop at the tip re-forms between passes of the hand (so a heavy producer shows one); the hand and the penis share by thickness over the contact (palm about 80 cm²), and a man's palm brushes little onto the scrotum; runs advance from their last fixed point (every .04, up to 28 points), keep to the perineal midline and wrap round the anal verge, laying a thin film behind; spit that lands beside the shaft never slides off more than landed; the strand settles at the glob's edge and never merges; what is worked up in the mouth is limited by stimulated flow (`M.salB`); the hand's load dries at about 5 µm a minute over the part of it open to the air (0.04 mL a minute for a fully open hand; a fist round the penis leaves about 6% open, fingers working on her about half), and the film under a gripping hand dries at a tenth of the open rate (humid air in the fist), so a typical producer shows a faint glaze strongest on the glans and a heavy one a clearly wet shaft. After: a wash is recorded on the record (`msr.wq`; a good wash keeps only oils, and the penis rings only if any would still show), semen liquefies over 15-35 min (area ×3.5, dries in one or two hours), jelly wears off with a half-life of about 3.5-4 h, unknown kinds are dropped on reading; what was left is drawn alongside the body's own fluids (only a live session replaces them: `MSlive`, `PFl`), and never while that person is in a session (`msLiveFor`). A man whose penis was removed has no penis film, drop or drool; a woman sutured closed lets nothing out. Closing the window on a pending Civil Protection event is an arrest, as Stop is. **Visual review rounds (v120):** two independent visual reviews of the captures led to: in `hfShade` the liquid's own surface (its height above about 150 µm plus gentle ripples, from material blue above 8; fainter blue is a blur tail, not liquid) sets only the specular normal, while the diffuse light, occlusion and shadows come from the skin alone (clear liquid lets the light through), with a faint caustic on a drop's far side; over liquid the lamp is treated as taller than it is wide (a strip term), so a wet cylinder carries a streak on its lit side, with a mild grazing (Fresnel) brightening, a soft knee against clipping, and highlights over liquid not dimmed by the hollow they lie in. In `wetPaint` the wet colour is each skin channel raised to a power (darker channels most: deeper and richer, never greyer), joined per strength class so overlaps do not stack; patches that straddle the lining edge are split by soft masks (`muF` sampled over the patch, `sk`/`ln`); runs start below the opening, have a rounded cross-section, a beaded highlight on the lamp side, a teardrop head shown while they move, and dry to a broken matte trace; tacky films are satin; a thick coat's meniscus is drawn only on its downhill edge; tide lines are broken and uneven (none round wide hand-spread films); cream lies as a plateau with a short margin, its lumps toward the downhill side with tapering smears, its collar sized from the cream at the opening; petroleum jelly is a faint amber that deepens the skin, its drag ridges broad and in the relief; liquefied semen turns to a translucent off-white glaze as it dries; flakes are soft-edged, 0.3-1.5 mm; froth is a raft of small bubbles sized by the drop. The penis film is clipped to his outline (`pu`), its ring values eased into their neighbours, a thin film already has a satin sheen, the drop is counted in half microlitres, the corona meniscus is broken. After a session, cream's solids on the lining are carried to the fourchette and dry there as a crust; the file names each fluid once, by the state most of it is in. Short wet hairs glint. Tests: `dev/tests/life_ms3.js`; captures `dev/tests/ms_wet_shots.js <tag>` → dev/out/crit.

- **Kept out (test):** automatic encounters, sex work assignment and assault never involve the player: `sxOk`, `drugOk` are false for the player; `saEvent` returns at once if the player is either party; `ghHairDay` makes no grooming decisions or partner requests for the player. Arrest, illness, injury and everything else apply.
- **Your screen (`vYou`, route `#you`):** large figure (`YOUV`: clothed, unclothed, back; redrawn hourly or when the lit skin changes; "Examine closely" opens the body modal), `youStat` (survival panel), and the full file (`#dossier` with `CSEL` = player; the dispatcher's arrest/raid/status/job controls are hidden in life mode). Navigation shows only `LIFEV` views; the header's dispatcher vitals are hidden (`body.life`).
- **Test:** `dev/tests/life.js` (menu, all three starts, sandbox controls, beginning, a diligent and a careless week).

---

## F. Known quirks found while documenting (not yet fixed)

Fixed in v108: the shared `hydro` key (hydrosalpinx is now `hsalp`; `keyFix` renames it in old saves), the double torsion roll (one roll, at the published rate), the comment on female excision, and the attacker's arousal line (now from their state).

Ask the user before changing behaviour here.

- `canalSti` seeds background STIs from age 16; `trOf` (trauma profile) and the railroad take people from 16. These are non-sexual paths, but worth knowing.
- In `cpDiscretion`, the beating weight `(1 - guilt*-.3)` grows with guilt; the sign may be unintended. In `doAct`'s meeting, `1.5*n/n` is always 1.5.
- `byCid` and `free()` are called inside per-person loops (O(n²)); this is fine at 72 people.
- Unused code: `WOUND_KIND`, `rhDraw`, `maleAnatV1`, `reproAnatomy`, the general case-trainer UI, and the body side view (disabled on purpose).
- `save()` runs on every ration-slider input event, and every 3 game hours (about every 0.75 s at 8×).
