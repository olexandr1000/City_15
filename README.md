# City 15 Union Terminal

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
