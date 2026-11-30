# City 15

Two browser pages for a Half-Life 2 roleplay server. No build step: open either file in a browser.

- `overwatch.html` — **Overwatch Dispatch**, a city-management simulation game.
- `index.html` — **Union Terminal**, an in-character Civil Protection records database.

## Overwatch Dispatch (game)

You run City 15 as Overwatch Dispatch: deploy Civil Protection units to incidents, set ration and water policy, manage holding cells, alert levels and announcements, and keep Overwatch confidence above zero for a 30-day term.

- Every citizen has a body: weight, height, age and job feed a Mifflin–St Jeor energy need; weight changes by (intake − need) / 7,700 kcal per kg, with metabolic slowdown when underweight. Water, micronutrients, injuries and three diseases (influenza, dysentery, tuberculosis) spreading block by block are all simulated.
- Hunger, thirst and force raise resentment; resentful citizens join the resistance, which paints graffiti, sabotages Factory 3, ambushes patrols and escapes through the canals.
- Rations cost credits, workers produce credits, and hungry or sick workers produce less. The quota rises every day.
- Every citizen also has a body and a mind: fat and lean mass (Forbes partition), 11 organs and systems (brain, heart, lungs, liver, kidneys, gut, blood, immune system, muscle, bones, skin) that decline and recover with nutrition, water, illness, wounds, sleep and age, six body regions that take wounds, derived vital signs, nine feelings, sleep, five personality traits, family and friends who react to each other's fate, and an inferred inner monologue.
- Deep health: six nutrient reserves depleting at clinical rates (scurvy, beriberi, Wernicke encephalopathy, pellagra, anaemia, osteomalacia, protein malnutrition with oedema), ration formulations, refeeding syndrome, winter weather and block heating with hypothermia, hygiene and wound infection leading to sepsis, chronic illness (diabetes, hypertension, asthma, epilepsy, COPD, heart disease) that consumes medical supplies, a full blood panel, psychiatric conditions (depression, anxiety and panic, PTSD, semi-starvation syndrome, learned helplessness, insomnia, prolonged grief, brief psychosis), cognitive testing, social support and a medical history for every citizen.
- Civil Protection personnel: every unit is a person under the mask with the full citizen body and mind, plus a career (merit, demerits, time in rank, promotion requirements, field promotions, demotion with reasons, Nexus academy training and certifications, division transfers), compliance conditioning, moral injury, shift fatigue with rotation or double shifts, misconduct (excessive force, dereliction, insubordination, corruption, refusal to execute, defection with weapons) and rank-gated augmentation up to fully transhuman Overwatch soldiers. Citizens apply to join and are evaluated on fitness, psychology, cognition, loyalty and family background; resistance members try to infiltrate.
- Randomized detachment: every new term generates a different Civil Protection roster. It has 10–13 units (9–12 on harsh) with random divisions, ranks, unit numbers, postings and people, and always includes a division leader, a HELIX medic, a JURY interrogator and three or four ration escorts.
- Augmentation: 63 Combine biomechanical implants across 16 categories, fitted by 10 surgical procedure types with personalised risk, 21 complications and post-operative recovery. Implant integrity, calibration and immune rejection change daily; neural load, immune burden and metabolic draw are tracked. There are 18 malfunction modes, 16 interactions (dangerous and beneficial) and withdrawal on removal. Effects feed combat, armour, speed, sleep, metabolism, hormones, emotions, guilt, aggression and the physiology engine, including an implanted defibrillator. Mechanical limbs restore amputees or replace healthy limbs on order. Starting kits scale with rank and division.
- Living city: every citizen and officer decides what to do each hour from needs, emotions, personality, body, family, tokens, a daily goal and the risk of being seen. Citizens sleep, work shifts, queue for rations, visit, care for family, go to the CMU, drink, hide, trade on the black market, scavenge, steal, inform or denounce, protest, meet in resistance cells, run operations and escape. Officers sleep, bond with the squad, visit and feed their families, drink, deal, train, and patrol vigilantly, lazily or predatorily. Caught offenders are warned, detained, beaten, made to pay a bribe or let go, under a patrol discretion policy. Production, rations, the black market, gossip, recruitment, informing and incidents all come from these choices. Each file has a Life tab with the current activity and its reasons, a 24-hour timeline, closest people and a decision log. The City view adds a Street life panel, and the map shows every person.
- Squads, ties and command: squads with patrol partners and cohesion, affinities between every pair of units that drift with personality, shared danger and rivalry, mentoring, barracks fights and false reports, leader quality and biased performance reports, corruption flowing down from leaders, succession and mutiny, four-soldier OTA squads that follow Overwatch protocol, and officers' families in the blocks (privileges, resistance threats, diverted rations, family pressure).
- Injury and violence: about 20 discrete injury types with site, severity, cause and course; hour-by-hour bleeding and haemorrhagic shock; staged infection, gangrene, tetanus, bone infection and sepsis; healing driven by nutrition, age, diabetes and care; permanent disabilities; injuries from raids, riots, interrogation, combat, fights with grudges and revenge on informants, accidents at work and at home, frostbite, and Xen life (headcrabs, poison headcrabs, antlions, barnacles, headcrab zombies); a CMU trauma ward with triage, surgery, transfusion and emergency care on arrival.
- Limb loss and mobility: amputation at four levels per limb (fingers/toes, hand/foot, below and above the elbow or knee) from machinery, explosions, unsalvageable limbs, frostbite and gangrene that spreads up the limb when surgery is late; arterial bleeding that only a tourniquet stops (bystanders, belts, CP units) and a major-trauma call; tourniquet ischaemia; phantom pain and lost body mass. Walking, aided, housebound and bedbound states; crutches, wheelchairs, prosthetic legs and hooks issued by the CMU, improvised by neighbours or bought on the black market, which wear out and break; carers from family and neighbours; stranded people who miss rations and water; bedbound complications (pressure ulcers, muscle and bone wasting, pulmonary embolism, hypostatic pneumonia, despair); CMU home visits.
- Reproduction and the suppression field: the Combine field silences the hypothalamic–pituitary axis and can be reduced or disabled at a cost in Overwatch confidence. Menstrual cycles with phase-by-phase oestradiol, progesterone, LH, FSH, prolactin, testosterone and AMH; ovarian ageing, perimenopause and menopause; testosterone and slowly recovering sperm counts, motility and morphology. All are suppressed by starvation, low body fat, stress, detention, illness, opioids, alcohol, breastfeeding and CP muscle grafts. Couples conceive at ovulation according to age, semen, contact, tubal health, desire and contraception. Pregnancy runs day by day with fetal growth, maternal needs and complications (miscarriage, ectopic rupture, hyperemesis, gestational diabetes, pre-eclampsia and eclampsia, abruption, praevia, rhesus disease, growth restriction, preterm labour, trauma, stillbirth). Labour at home or at the CMU includes obstructed labour, caesarean section, postpartum haemorrhage, tears, puerperal infection, fistula and hysterectomy. Infants are registered with their own CID and fed by breast, wet nurse or formula; they face prematurity, asphyxia, cold, sepsis, diarrhoea, jaundice and starvation. Also modelled: mastitis, postpartum depression, PCOS, endometriosis, fibroids, PID, cervical and prostate cancer, enlarged prostate, hypogonadism, erectile dysfunction, varicocele, orchitis, testicular torsion, infertility, and chlamydia, gonorrhoea and syphilis spreading between partners.
- Physiology engine: every person runs an hourly model of circulation and metabolism. Blood volume, dehydration, capillary leak and IV fluid set preload; heart muscle, pH, temperature, potassium and sepsis set contractility; vascular tone sets resistance; an age- and drug-limited baroreflex defends pressure. Ventilation sets CO₂ and alveolar oxygen, and the oxygen–haemoglobin curve gives SpO₂. Oxygen delivery against consumption drives lactate and acidosis. Also modelled: thermal balance with shivering, fever and cold homes; glucose, glycogen, insulin, counter-regulation and ketones; potassium, sodium, GFR and urine output; GCS; coronary ischaemia, myocardial infarction, atrial fibrillation, strokes and lethal arrhythmias; organ damage from poor perfusion; cardiac arrest with bystander CPR or defibrillation; CMU and HELIX resuscitation. The citizen file shows a live ECG, pleth and capnography monitor, two-day trends, haemodynamics, organ perfusion, model-driven labs, and the chain of events before death.
- Live files: open citizen and officer files update continuously in place, even while hovered, without flicker or losing scroll. Bars and body diagrams animate between values. The bedside monitor is a real-time canvas: sweeping ECG lead II with sinus arrhythmia, irregular atrial fibrillation, ST elevation, peaked T waves and J waves; a plethysmograph whose amplitude follows perfusion; and a capnograph. Its numbers ease toward the physiology, refresh once a second and blink on alarm. A dead patient shows asystole.
- Detainees can be questioned turn by turn in an interrogation room with a dialogue system: questions, rapport, pressure, coercive conditions, force and 27 fictional Combine, HELIX, xenian and contraband compounds with interactions, antidotes, overdoses and dependence, all acting on the subject's body and mind. Answers come from what the subject actually knows; coercion and drugs make subjects talk more but lie, confabulate and accuse innocents far more often, and statements are never labelled true or false.
- The in-game **Field manual** explains every rule and number.

Progress autosaves in the browser.

## Union Terminal (records database)

A Civil Protection records terminal for a Half-Life 2 roleplay server. Units log in with a designation (`C15.UNION.i3-4471`) and use it in character to look up citizens, log violations, issue BOLs, file incident reports and run dispatch.

Open `index.html` in any browser. No build step and no server are needed.

## Sections

| Section | What it does |
|---|---|
| Citizen query | Search by CID, name, block, job or physical description. Open a dossier with mugshot, biometrics, residence, CWU/CMU affiliation, loyalty index, ration tier, flags, violation history and unit notes. Log violations, add notes, adjust loyalty, issue a BOL, edit or expunge. |
| BOL / Warrants | Active lookouts ranked Capital, High, Routine. Issuing one can broadcast it to every terminal's ticker. |
| Incident reports | Numbered reports (`IR-0413`…). Charges on a report are added to each cited citizen's record. |
| Unit roster | Designation, rank, division, post, biosignal and 10-code status. Setting a unit to *Biosignal lost* raises a code 3 alert. |
| Penal code | Universal Union dispatch codes (507, 23, 63, 148, 243, capital malcompliance…) plus City 15 local statutes (`C15-01`…). |
| Dispatch | Sociostability level (Stable → Marginal → Unrest → Judgment Waiver → Autonomous Judgment), Overwatch broadcasts and the radio log. |
| Records admin | Export or import the whole database as JSON, or reset to the example records. |

## Ranks and permissions

`RCT, i5, i4, i3, i2, i1, OfC, EpU, DvL, SeC`. Divisions: UNION, HELIX, GRID, JURY, VICE.

- Recruits cannot log capital verdicts or send Overwatch broadcasts.
- An amputation verdict needs Judgment Waiver / Autonomous Judgment, or OfC rank and above.
- OfC and above can change the sociostability level, issue Capital BOLs, strike violations, expunge records, enlist or discharge units and reset the database.

## Storage

Records live in the browser's `localStorage`, so each machine has its own copy. To share records between players, export the JSON from **Records admin** and import it on the other terminal.

## Customising

All reference tables sit at the top of the `<script>` in `index.html`: `RANKS`, `DIVS`, `SECTORS`, `FLAGS`, `VERDICTS`, `ALERTS`, `PC` (penal code), `AMBIENT` and `BROADCASTS`. The example citizens, units, BOLs and reports are in `seed()`.

Fan-made tool. Half-Life 2 and its setting belong to Valve; this project is not affiliated with Valve.
