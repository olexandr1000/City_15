# dev/: tools and tests

Everything here is for working on `overwatch.html`; none of it ships. Output (logs, screenshots, the built artifact) goes to `dev/out/`, which is git-ignored.

| Script | What it does |
|---|---|
| `bash dev/check.sh` | Syntax check of the page's main `<script>` (`node --check`). Run after **every** edit; prints `SYNTAX_OK`. |
| `python3 dev/map.py` | Regenerates `docs/FUNCTIONS.md` (every section, function and global with its line number). Run after every edit that adds, removes or moves functions. |
| `bash dev/run_tests.sh [ej\|all]` | Regression suite in headless Chromium (Playwright). Log in `dev/out/tests.log`, summary line at the end. |
| `bash dev/build_artifact.sh` | Builds `dev/out/overwatch-dispatch.html`, the page that is published as the claude.ai artifact. |

Requirements: Node 18+ and Playwright with Chromium (`npm i playwright && npx playwright install chromium`; in Claude's cloud sessions both are pre-installed, do not reinstall).

## How the tests work

Each test is a standalone Node script: it opens `overwatch.html` in headless Chromium, starts a sandbox game (`#diff` = `sandbox`, `#begin`), drives the page through `page.evaluate` (calling the page's own globals: `G`, `step()` = one game minute, `setSpeed()`, `refresh(true)`, `CSEL`/`CTAB`, `window.__ow.fast(days)`), and prints a compact result. Page errors are collected and printed as `errors [...]` or `pageerrors N`. Run one with `node dev/tests/<name>.js [args]`.

**Passing looks like:** `SYNTAX_OK`; every `errors []` empty and `pageerrors 0`; no `bad [[...]]` (NaN/undefined scans list offenders there); age-gate tests show no anatomy for ages 12/16/17 (`Not examined under 18.`, all flags `false`) and anatomy only at 18+; no `PAGE CRASHED`. Timings vary with the machine; compare against the previous run, not absolute numbers.

## The tests

Age gates (must pass after any change to anatomy, reproduction or sexual content):
- `d_minor` body figure genitals and breasts at 12/16/17 vs adult (front view).
- `g_back_minor` the same for the back view.
- `x_minor` the reproductive file's female views and examination under 18.
- `rexam_minor` the diagnostic examination button and tab under 18 (none) and at 30 (both).
- `mx_minor` the male reproductive views under 18 (and present at 18). `e_rob` also checks that a minor has no ejaculation controls, plan or profile.

Systems (each runs days of game time and checks the system's output and the UI it feeds):
- `rexam_test` reproductive examination; `anat_test` internal anatomy views; `pose_test` body poses from state; `skin_test` skin markings and hair; `health_ui` health tabs and vitals; `live_test` live file patching and the bedside monitor (injury, bleeding); `hf_test` the body view with injuries, pressure sores and spinal curvature; `sandbox_test` sandbox start state; `child_test` growth to adulthood; `trauma_test` injuries, healing, disability; `aug_test` Civil Protection augmentation; `castr2` castration in the cells; `conv_test` the Stalker conversion programme; `res_ui` and `sel_test` the Resistance tab after 25 days; `man_chk` the manual's sections; `rec_all` and `sxsim_test` encounter engine and records over 15-25 days; `custody_test` detention over 30 days; `sti_ui` STIs in the UI; `vv_state` vulva view state over days.
- `quirks` the fixes from documenting: hydrosalpinx labelled correctly (and fixed in old saves), one torsion roll at the real rate, the attacker's arousal line from their state (victim: fear only, no orgasm); screenshot of an assault record to `dev/out`.
- `groom` the shaving and trimming simulation: 40 days of who grooms with what and how it turns out (counts of shaves, trims, no-blade days, partner asks and answers, outcomes), then a dull-blade dry shave drawn for a woman and a man at day 1 and day 4 (screenshots in `dev/out`).
- `life` Live as a citizen: the menu, Hardcore (preview, reroll, no save written while creating), Normal (sex, ethnicity), Sandbox (age capped at 70, vulva and penis controls taking effect), beginning a life (your screen, the reduced navigation, the save), and a diligent and a careless week (calories eaten and burned, weight, hunger, tiredness).
- `life_gen` the creation screen's genital view: hers whole and close, at rest and lips parted; his soft and hard; each lit and owned by the candidate (screenshots in `dev/out`).
- `life_px` the player's intimacy: alone, with a partner (asked until yes, a condom, acts chosen minute by minute), with a client (offer, agreement, payment), a man finishing inside without a condom (sperm reaches her); records in both files, the record viewer opens.
- `life_ms` masturbation: setup, a woman's poor technique then her own map (time to orgasm, edging, a second orgasm, what she learned, the lit view), a man with lubricant on "Keep going" to ejaculation and clean-up, real time with the lit view still lit and pinned after quick presses of "1 minute", an object used anally and dry, being walked in on, a cell and its guard, closing mid-way, refusal under 18 (screenshots `ms_her.png`, `ms_him.png`).
- `life_ms2` masturbation, second round: her view by technique (rest, hood drawn back, held apart, the edge with its contraction picture) and his (foreskin, the ejaculation simulation playing in the window), places by where the player is and the hour, the plaza until arrested (events, detention, violation), a walk-in invited until the partner agrees (partner session with arousal carried), noise loud and quiet, a poor technique alone and with the body leading, an unwanted memory, sober and drunk, soreness the next day, the face-down habit over 14 sessions, the toy in the lists (screenshots `ms2_*.png`).
- `life_ms3` wetness: spit on the fingers and its drips, the lips rubbed, fingers inside (cream, the opening widened), orgasm (pushed-out fluid, Skene's fluid), cream by cycle phase (after ovulation > before > at ovulation), standing with lubricant (runs) and a finger in the anus, a man letting spit fall (misses); amounts per stage and lit screenshots `ms3_*.png`.
- `ms_wet_shots [tag]` (not in the suite) captures the session's fluids at large size for review: her spit, rubbing, cream, orgasm, lubricant standing, jelly; his pre-ejaculate (typical and heavy producer, held below the edge), spit let fall; residue in the file view at 30 min, 3 h, 12 h and his at 2 h; writes dev/out/crit/<tag>_*.png and prints each state.
- `ms_minor` copies a session's residue record (`gh.msr`) onto a 16-year-old and an adult of each sex: for the minor nothing is read, drawn or described (`msResAt`, `msResPen`, `msResMS`, `msResText`, `ghText`, `andShow`'s penis film, the vulva view unchanged); for the adult it all shows.
- `ms_places` every location's own places to masturbate (home with each block's own pair, streets, Factory 3, canals, station, Nexus, outlands, cell): each location offers its own set, all 12 blocks differ, and every place runs a 30-minute session with its interruptions without an error.
- `ms_ways` every place's positions in every way of being dressed they allow, for a woman and a man (about 1,450 short runs, no error), then the effects: no lubricant through cloth, semen into the underwear through trousers, the fly keeps the testes in and the root held, her wetness soaks the gusset and the lips stay closed under cloth, clothes make a passer-by less likely to notice, the tap washes lubricant off and holds the lips apart, the laundry machine stops and starts and adds when running, a bare pipe burns bare skin only, thigh pressing works far better for the woman whose way it is, and the window offers the positions, the clothes and "Shift position or clothes". Prints `OK`.
- `ms_ui` the session window: over a session done badly the body starts to want things (exact or only a direction), tapping a want does it, thoughts are always on, whole sentences at rest and fragments near the end, and more frequent near the end, the feeling changes with the state; the tabs, the log and the bottom bar are there, and an interruption's choices sit in the bar. Prints `OK`.
- `ms_sound` sounds by source (a wet fast stroke louder than a dry slow one, quiet swallows the voice but not the touch, a vocal person's climax louder than a quiet one's, the machine covers and stopping it uncovers, the Sounds card), and who they are (a person with strong kinks thinks of them most of the time once aroused, kink wants include longings and doable things, conformist and defiant voices differ). Prints `OK`.
- `ms_px` encounters: both people speak (more than one volume), the partner asks for things and asks questions (answering works, doing as asked raises their comfort), the partner replies to what the player says, the player's thoughts are logged and the partner's kept but never shown, both genitals are drawn (and never a minor's), sounds of both and of the act, three tabs, and a paid encounter runs on the same window. Prints `OK`.
- `ms_layout` windows on a phone: the page behind an open window stays put (wheel) and returns to its place on close; no overlaps, touching blocks or sideways spill in the alone and together windows at 320 and 390 px (setup steps, session with and without the picture, after, done, an encounter with a question open, its end); the pinned pulse panel folds once with no jump.
- `ms_look` the life-mode window: the three-step start and its summary, "Like last time", room sound on and off with the window (and the life-mode look removed on close), and in live mode an interruption that takes the screen and decides itself after nine seconds. Prints `OK`.
- `nofield` the sandbox "suppression field never on" option: the option row, bodies and children at the start and after 30 days, against an ordinary sandbox city. `h_nan`, `b_nan`, `child_test` and `vv_state` accept a `nofield` argument to run in such a city.
- `b_nan` scans every body card for NaN/undefined; `h_nan` scans every reproductive view of every adult (several positions, close and wide) for NaN/undefined; output `bad [...]` must be empty.

Renderer and phone behaviour:
- `m_tab <width>` male reproductive tab, every view, screenshots to `dev/out`; `v2_shot 390` vulva views at phone width; `m_sw` male view switching (pictures made/abandoned); `h_sw [phone]` rapid switching between external views and the examination (stalls, memory); `m_many <N> <F|M>` walks N people's views and reports what accumulates (DOM nodes, heap, renderer stores).

Ejaculation and memory:
- `e_rob` robustness: leaving mid-run, switching views, another man, a minor, refusal; `e_after4` the afterwards time-lapse (5/20/60 min) timing; `e_mem` real-time switch on Ejaculate and the purge when his view, tab, person or screen is left; `e_trail` the air layer leaves no stale pixels; `e_multi <N>` N men in turn on phone emulation: start time, fps, heap, canvas pixels alive (`cvMPx` must stay flat from man to man and fall when leaving), cache sizes; `e_prof` per-frame cost of each stage.
