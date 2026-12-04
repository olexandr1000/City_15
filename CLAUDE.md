# CLAUDE.md: start here

This file is read automatically by Claude Code. It is the handover for any agent or model picking up this project after a context reset. Read it fully, then the docs it points to for the part you are working on. **Keep these docs true:** when you change how something works, update the doc that describes it in the same commit (see "Before you finish" below).

## What this is

**Overwatch Dispatch: City 15**, a single-file browser simulation set in the Half-Life 2 roleplay world. The player is the Combine's dispatcher for City 15: they run Civil Protection units, incidents, rations, detention and policy, while every citizen lives a simulated life (physiology hour by hour, injuries, illness, drugs, emotions, relationships, reproduction, ageing) with a full medical and reproductive file that can be examined in procedurally drawn, lit anatomical views. There is also the canal population and the Resistance outside the walls. The mode the work now goes into is **Live in City 15** (the life sim, SYSTEMS part G): the player is one citizen on the same simulation, seen from their own eyes, moving from place to place; everything else runs in the background. The menu is titled "City 15".

| Path | What it is |
|---|---|
| `overwatch.html` | **The app.** About 17,600 lines: CSS, markup and one large `<script>` (vanilla JS, procedural SVG, canvas). No build step, no dependencies, no server. Open it in a browser. |
| `README.md` | Player-facing feature list and change log (one bullet per user-visible change; newest work is near the end of each list). |
| `CLAUDE.md` | This file: rules, workflow, map of the docs. |
| `docs/ARCHITECTURE.md` | How the program runs: boot, state, the clock and main loop, views and re-rendering, DOM patching, saving, rendering and lighting pipelines, caches and memory rules. |
| `docs/SYSTEMS.md` | Every simulation and view system: what it models, entry points, state fields, when it runs, how systems connect, gotchas. |
| `docs/FUNCTIONS.md` | **Generated** index of every section, function and global with line numbers. Regenerate with `python3 dev/map.py`. |
| `docs/STATUS.md` | Where the work stands: recent history, the published artifact, known limits, ideas the user has agreed to or asked about. Update it at the end of every task. |
| `dev/` | Syntax check, test suite (Playwright), index generator, artifact build. See `dev/README.md`. |
| `index.html` | An older, separate page ("City 15 Union Terminal", a Civil Protection records database). Not part of the simulation; leave it alone unless asked. |

## Rules from the user (non-negotiable)

1. **Adults only, clinical tone.** Every anatomical, sexual or reproductive view, control and text is gated to `c.age >= 18` (minors see "Not examined under 18."). Encounters are between consenting adults; sexual assault is recorded as a crime with clinical consequences: it **never records an orgasm or any arousal for the victim** (the victim's line is fear); at the user's request (Dec 3, 2026) the assault chart shows the **attacker's** arousal level, worked out from their recorded state (`saArous`). In life mode the player chooses their own intimacy (`PX`): the other person must agree and can stop at any time, and the player is never the victim or perpetrator of assault. After touching anything in these areas run the age-gate tests (`d_minor`, `g_back_minor`, `x_minor`, `mx_minor`, `rexam_minor`, `e_rob`).
2. **Complex, dynamic, realistic, individual.** The user wants every feature to be a real simulation, not a static picture: driven by each person's own state, seeded per person so it is stable for them and different between people, changing with time and circumstance. Prefer depth and realism over shortcuts, and take time on each step.
3. **True scale, real references.** Anatomy and physiology are checked against real measurements and clinical/scientific references (research is allowed and expected; cite the reasoning in code comments). Sizes are modelled in real units internally.
4. **Do not work on the body viewer's side profile view.** It is disabled at the user's request.
5. **Do not lower quality to fix performance.** Fix memory and speed by doing the same work smarter (caching, reuse, freeing, budgets), not by dropping fidelity. Phones (iOS Safari) are a primary target and have tight canvas/image memory.
6. **Test runs stay within 60 days of game time.**
7. **Git:** develop on the branch the session names (historically `claude/metro-police-hl2-database-vhi4rl`), commit and push when a task is done, never open a pull request unless asked. Never put model names or IDs in commits, code, comments, docs or the artifact. End commit messages with the attribution lines the session's system reminder gives.
8. **Publish** the updated page to the user's existing artifact when a user-visible change is done (see "Publishing").
9. **All work goes to the life sim (Dec 4, 2026).** The dispatcher game stays exactly as it is, with no changes: its views, look, navigation and controls. Shared simulation code may change only in ways that leave the dispatcher's behaviour the same (`dev/tests/life_places.js` checks its navigation, colours and header). The life sim has its own look (`body.life`), its own five screens (the place you are in, City, You, Inventory, People) and places you walk between; new features go there.

## How to work in this file

- **Never read `overwatch.html` whole.** Find things with `docs/FUNCTIONS.md` (line numbers), `grep -n`, and `sed -n 'A,Bp'`. Lines are very long (many functions are written on one or a few lines); use `cut -c1-300` when grepping.
- **Edit with exact-string patches.** The established method is a small Python script that reads the file, replaces exact substrings with `assert s.count(old) == 1` (or the expected count) before each replacement, and writes once at the end, so a mismatch changes nothing. The Edit tool also works when the old string is unique. Keep a backup copy in your scratchpad before large patches.
- **After every edit:** `bash dev/check.sh` (prints `SYNTAX_OK`). After adding/moving functions: `python3 dev/map.py`.
- **Code style of this project:** dense one-line or few-line functions; short names for hot math; comments are plain prose that explain the real anatomy, physiology or behaviour behind the code (what happens in a real body and why), not the code mechanics. UI text is plain English in the same clinical voice. Measurements shown to the player are in US customary units (`ftIn`, `lbs`, etc.); internal models use metric.
- **Randomness:** per-person traits come from `seeded(n)` (a deterministic generator) keyed on the CID, and are cached on the person's look object (`lookOf(c)`), so a person's body, face, hair and quirks never change between renders. Use `Math.random()` only for things that should differ each time (e.g. each ejaculation's plan seed).
- **Rendering functions are pure string builders**: they return SVG strings with element ids made unique per person/view; lighting and animation are applied afterwards by the renderer passes (see ARCHITECTURE). Keep new SVG ids unique.
- **Memory rules** (phones die otherwise): every cache has a cap; per-person caches (lit pictures, hair strands, the ejaculation's buffers) are kept only while that person's file is open (`ejWatch` → `hfScope`, `ejPurge`); canvases that leave the page are emptied (`width = height = 0`, see `ejFree`); never create canvases per frame; reuse working arrays. Measure with `dev/tests/e_multi.js` and `m_many.js` after renderer changes.

## Testing

`bash dev/run_tests.sh` (core, about 20-30 min) and `bash dev/run_tests.sh ej` (ejaculation/memory, about 5 min). Run the relevant single tests while iterating (`node dev/tests/<name>.js`). What passing looks like, and what each test covers, is in `dev/README.md`. For visual work, take Playwright screenshots (phone: `devices['iPhone 13']`) into `dev/out/` and look at them; the user judges by eye on a phone.

## Publishing

The user follows the work through a private claude.ai artifact: **https://claude.ai/artifact/QgncBs7LTuKfVXriaAtNeY** ("Overwatch Dispatch"). To update it: `bash dev/build_artifact.sh`, then the Artifact tool's publish with `file_path` = `dev/out/overwatch-dispatch.html` and `url` = that link (read it first with `action: "read"` if this conversation has not published it yet). The build keeps only the parts of `overwatch.html` between the `<!--ARTIFACT-START-->`/`<!--HEAD-END-->` and `<!--BODY-START-->`/`<!--BODY-END-->` markers; do not remove those markers. The version number in `docs/STATUS.md` goes up by one with each publish.

## Before you finish a task

1. `bash dev/check.sh`, the relevant tests (age gates for anything anatomical), and a look at screenshots for visual work.
2. `python3 dev/map.py` if functions moved.
3. Update `README.md` (a bullet for each user-visible change), `docs/SYSTEMS.md` / `docs/ARCHITECTURE.md` if behaviour or structure changed, and `docs/STATUS.md` (what was done, version, anything left open).
4. Commit, push, publish. Tell the user plainly what changed and anything you could not do.
