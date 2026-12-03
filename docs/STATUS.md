# Status: where the work stands

Update this file at the end of every task (newest first in "Recent work"). It is the running memory of the project between sessions and models.

## Published

- Artifact: https://claude.ai/artifact/QgncBs7LTuKfVXriaAtNeY (private to the user; updated in place).
- Current version: **v106** (memory fixes for the ejaculation view and person-scoped lighting cache, plus these docs).
- Branch: `claude/metro-police-hl2-database-vhi4rl`.

## Recent work (newest first)

- **v106: memory and caching.** After three or so men's ejaculations the phone slowed and nearly crashed: each run's canvases (fluid, wet shadow, moving picture, air, the still behind the penis) were left for the browser to free, and iOS frees canvases slowly. Now every canvas is zeroed as it leaves the page (`ejFree`, `ejDrop`), the air layer is at most 800 px wide and only its last-drawn box is wiped, a once-a-second watchdog (`ejWatch`) purges the whole ejaculation state (`ejPurge`) two seconds after his external view is no longer on screen, and the examination's lit pictures/hair (`HFC`, `HFL`, `HFH`) are tagged with their owner's CID and evicted when that person's file is closed (`hfScope`). Pressing Ejaculate switches the clock to real time (`setSpeed(0)` with a toast). Measured: live canvas pixels flat at ~8 MPx per man (was growing 9.7→19 MPx over four men), 1.4 MPx after leaving. Added CLAUDE.md, docs/, dev/.
- **v105: ejaculation EJ1-EJ6.** Semen composition per man and per spurt (pre-ejaculate, prostatic fluid, seminal-vesicle gel, sperm; thickness drives flight, breakup, pooling, flow); plateau with breathing and pre-ejaculate; belly topography and navel with gravity-driven thin-film flow; afterwards time-lapse (detumescence in two stages, liquefaction ~20 min, drying, wet then matted hair); "Counts" mode (his stores empty, record, refractory period with refusal); medications and conditions (premature/delayed ejaculation, opioids, alcohol, ejaculatory duct obstruction, hyperspermia).
- **v104:** the penis animates over a still, inpainted background (no skin dragged behind the shaft); smoother on phones.
- **v103:** shaft, glans, scrotum/testes, perineum and anus contract with each pulse, including dry pulses.
- **v102:** renderer memory leak fixed (`hfPrune`); first ejaculation simulation with fluid physics; hyperspermia.
- **v100-v101:** male external view as a lit height-map relief; glans, foreskin and shaft reworked; men's hair system on par with women's.
- Before that (Nov 28 - Dec 2, 2026), in order: the dispatch game; citizens' organs, feelings, relationships; interrogation; Civil Protection as people; injuries and trauma care; limb loss; reproduction and the suppression field; hourly physiology and the bedside monitor; augmentation; the living city; conversion; portraits; the full-body examination view; reproductive examination and case modes; encounters, preferences, sexual function, couples; crime, drugs, sex work, assault; bodies (composition, ageing, posture, skin, hair, hands/feet, back view; side view built then disabled); castration; the canals and Resistance; attractiveness; ovarian cycle/sperm/conception, pregnancy, labour, newborn, inheritance; the living vaginal organ and periods; the gynaecological views (vulva, speculum, height-field lighting, hair, fluids, conditions); the man's reproductive file and external view. `git log --oneline` has the full list; README.md describes each feature.

## Known limits and things to watch

- Phones (iOS Safari) are the tightest target: canvas and decoded-image memory, not JS heap, is what runs out. Any new canvas layer must be zeroed when it leaves the page and sized within a budget.
- Leaving a man's ejaculation view discards it entirely (by design, at the user's request); coming back to someone relights their views (a second or two each).
- The body figure's own lighting cache (`LITC`, 28 slots) is not person-scoped; it is small and capped.
- The side profile view of the body is disabled and must stay untouched unless the user asks.

## Ideas discussed with the user (not done)

- None outstanding from the last session. When the user asks "how could this be more realistic", answer with concrete, researched options and wait for them to choose.
