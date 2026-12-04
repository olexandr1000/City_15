# B. True 3D form of the adult vulva and surrounding region, at rest, in three positions, and on bearing down

Compiled 2026-12-04 for the City 15 anatomical model (adults only, clinical use). Lengths in mm unless stated. Companion to `A_dimensions.md` in this folder (surface dimensions); this file is about **shape, depth, layering, and how the form changes with posture and straining**.

---

## 0. Evidence tags and access limits (read first)

| Tag | Meaning |
|---|---|
| **[S]** | Seen this session in search-extracted text of the source (abstract, table or review text). Closest to verified. |
| **[L]** | Published literature or standard anatomy text as I know it, **not re-opened this session**. Widely quoted; check before quoting in code comments as a citation. |
| **[E]** | Modelling estimate: my own derivation from the cited numbers plus geometry and anatomy. No direct measurement was found. Use as a prior and seed per person around it. |

Access: the fetch tool reached only `commons.wikimedia.org` and `upload.wikimedia.org` (the session's network allowlist). PubMed, PMC, Wikipedia, Wiley, OUP and Springer all failed DNS, so no full text or table was opened directly. Everything [S] came through the web-search tool's extracts. The shared web-search budget (200 calls per turn across all agents) ran out before every gap was closed; open items are listed in section 9.

---

## 1. The one idea that fixes the "flat, cartoony" look

The vulva is **not a height field with a slot**. In true 3D it is a set of **folds, pads and tubes that overhang, undercut and touch each other**, sitting in a **deep groove between two soft cylinders (the thighs) and two soft domes (the buttocks)**, all wrapped around the **underside** of the bony pelvic outlet. Anything single-valued in depth cannot represent these features:

1. **Labia majora are bolsters, not ridges.** Each is a sausage-shaped fat pad in a skin sac. Its medial face is close to vertical (perpendicular to the vestibular floor) and, at rest, presses flat against the opposite medial face. The closed pudendal cleft is a **contact surface**, not a valley with a visible floor.
2. **Labia minora are thin free fins** (about 1-5 mm thick) rising from the floor of the interlabial sulcus. They **lean medially and overhang the vestibule** like two curtains whose free edges touch in the midline. Under them is a roofed space.
3. **The clitoral hood overhangs the glans**, which sits in a small pocket.
4. **The introitus is the mouth of a tube** whose walls are in apposition at rest. The lumen is a closed transverse slit or H, not a hole. The canal heads **cranially and then bends back** toward the sacrum (section 2.4).
5. **The interlabial sulcus is an undercut groove** between the medial base of the labium majus and the lateral base of the labium minus.
6. **The perineum and anus lie in a deep valley.** In standing and supine-legs-together, that valley is closed by the medial thighs in front and the buttocks behind. The natal cleft is another contact surface, 2-6 cm deep.
7. **The whole sagittal strip curves through about 150-180°.** From the mons (which faces forward) it runs to the vestibule (facing down, or toward the feet when supine), then the perineum, then the anus (facing down and back), then the natal cleft (facing back).

**Recommended construction [E]:** build a base "outlet" surface draped over the bony pelvis (pubic arch, ischial tuberosities, coccyx). Add **offset fat volumes** with their own thickness fields: mons, labia majora, medial thigh, buttocks, ischioanal fat. Add **thin shell sheets with thickness** (labia minora, hood). Add a **tube** (vestibule to vagina). Then solve **contact** (cleft closure, minora apposition, natal cleft, thigh-to-labium contact) under posture-driven boundary conditions: hip flexion, hip abduction, pelvic tilt, gravity direction and abdominal pressure. Section 8 lists the parameters.

---

## 2. Reference frame and a placement rig (reference woman)

### 2.1 Frame
Body frame in standing anatomical posture: **+Z = cranial, +Y = anterior, +X = the woman's left**. The origin **O** is the centre of the vaginal introitus (hymenal ring) at surface level. The reference woman is about 30 years old, nulliparous, BMI about 22, with normal pelvic tilt. All coordinates are **[E]**, built so that the distances match the cited means (checks are given in brackets).

### 2.2 Midline landmarks (X = 0), standing posture

| Landmark | Y (ant.) | Z (cran.) | Notes / checks |
|---|---|---|---|
| Introitus centre O (surface) | 0 | 0 | The vestibular surface normal at O points **down and about 15-25° forward** in standing [E] |
| Posterior hymen margin | -6 | -0.5 | At rest the closed introitus is about 10-15 mm front to back [E] |
| Posterior fourchette (frenulum of labia minora) | -8 | -1 | Fossa navicularis (5-8 mm) lies between it and the hymen [L] |
| Anal verge, anterior edge | -30 | +3 | Fourchette to anal verge: Kreklau "perineum" **21.3 ± 8.5** [S, via A]; Lloyd **31.3 ± 8.5 (15-55)** [L] |
| Anus centre | -40 | +6 | Fourchette to anus centre (AGD-AF): **37.7 ± 6.3** (Murcia, age 20, lithotomy) [S]; **32.3 ± 8.1** (non-endometriosis controls) [S]; **35.9 ± 8.8** (n = 307) [S] |
| Coccyx tip (bone, deep) | -72 | +30 | Anus "about 4 cm in front of and a little below the tip of the coccyx" (Gray's) [L]. The skin of the natal cleft is about 15-30 mm posterior to the bone |
| Urethral meatus | +16 | +12 | Meatus to posterior hymen (POP-Q gh) is about 25 mm (rig). Nulliparous gh **2.2 ± 0.5 cm** (Peru) [S]; MRI gh **2.7 ± 0.6 cm** (younger nulliparae) [S] |
| Glans clitoridis (centre) | +33 | +33 | Meatus to glans is about 27 mm (rig). Lloyd **28.5 ± 7.1 (16-45)** [L]; Kreklau **22.6 ± 7.7** [S, via A]. Anus to glans is about 80 mm along the surface: AGD-AC **80.4 ± 10.5** [S], **83.8 ± 12.9** [S] |
| Anterior commissure of labia majora | +45 | +58 | Labia majora length (posterior to anterior commissure) is about 85-90 mm along the curved surface. Lloyd **93 ± 13 (70-120)** [L]; Kreklau about 80 (12-180) [S]. AGD to the *top* of the vulva (Kavanagh 2026) is **121 ± 19** [S], which matches the anus-to-anterior-commissure distance in this rig (about 115-120) |
| Inferior border of pubic symphysis (bone) | +22 | +45 | The glans sits about 10 mm in front of it and about 12 mm below it; the meatus is about 33 mm below it [E] |
| Superior border of symphysis (bone) | +40 | +82 | The symphysis is about 40 mm tall, its long axis tilted forward and up [L/E] |
| Mons, point of maximal projection (skin) | +70 | +88 | About 25-35 mm of soft tissue in front of the symphysis at BMI 22; range in section 6.1 |
| Upper border of the mons (suprapubic crease / upper edge of the hair) | +62 | +125 | Anterior commissure to upper mons border is about 80-110 mm along the skin [E]. An older study gives the triangle as **base 16 ± 2 cm, height 13 ± 2 cm** (15 women plus 13 cadavers; body-size dependent) [S] |

### 2.3 Lateral and bony landmarks (mirror for the right side)

| Landmark | X | Y | Z | Notes |
|---|---|---|---|---|
| Labium majus crest at the introitus level | ±13 | 0 | -16 | The crest stands about 12-20 mm proud of the vestibular floor at BMI 22 [E]; each labium majus is about 20-30 mm wide here [E] |
| Genitocrural fold (labium-thigh crease) at the introitus level | ±40 | 0 | -8 | Lies roughly over the ischiopubic ramus and the adductor origins [L/E] |
| Ischial tuberosity (bone, lowest point) | ±58 | -25 | +20 | Intertuberous distance **121.8 ± 11.7 mm** (MRI, 710 women aged 21-50) [S]; **11.2 ± 1.0 cm** (n = 99) [S]. The interischial line passes through the perineal body, just in front of the anus [L] |
| Ischiopubic ramus | from (±8, +22, +45) to (±58, -25, +20) | | | Subpubic angle **87.4 ± 6.6°** [S]; **89.5 ± 7.4°** [S]. One pelvimetry table gives 132 ± 12° (different method; treat with caution) [S] |

### 2.4 Vaginal canal axis (connects the surface to the deep model)
- MRI of 80 women with normal support (Luo, Betschart, Ashton-Miller, DeLancey 2016) [S]:
  - Widths from caudal to cranial: **17 ± 5, 24 ± 4, 30 ± 7, 41 ± 9, 45 ± 12 mm**.
  - Lengths: anterior wall **63 ± 9**, posterior wall **98 ± 18**.
  - Surface area: **72 ± 21 cm²**.
  - Three segmental axes at **90 ± 11°, 72 ± 21°, 41 ± 22°** to the horizontal. The extract does not say which segment is which.
  - Demographics explained at most 16% of the variance (R² ≤ 0.16) in any dimension.
- Barnhart 2006 (MRI) widths [S]: **proximal 32.5 → pelvic diaphragm 27.8 → introitus 26.2 mm**. Cervix to introitus **62.7 mm** (range 40.8-95.0).
- **Interpretation for the rig [E]:**
  - The Luo angles are most consistent with angles measured from the anteroposterior axis of a sagittal image shown in standing orientation, read **caudal to cranial**. On that reading, the **distal third runs almost straight cranially** from the introitus (at 90° to the AP axis, i.e. parallel to the body's long axis). The **mid vagina** leans back to about 72°. The **upper vagina** lies at about 41° to the AP axis, heading posteriorly toward S3-S4 over the levator plate. The bend between the lower and upper segments is about 130-140° (interior angle).
  - This matches the classic description: the lower vagina is near-vertical and the upper vagina near-horizontal, resting on the levator plate in standing [L].
  - The SDs are large (±11-22°), so seed per person.
- Supine, legs straight: the canal runs **toward the head** for 2-3 cm, then **down toward the table** (dorsally) [E].
- Lithotomy: clinical teaching is to insert a speculum **directed posteriorly (toward the table, "toward the sacrum") at about 45° from horizontal** [L].
- Cross-section of the collapsed canal [S]: axial MRI shows a "normal **H-shaped collapsed configuration**". The lower canal is flattened front to back into a transverse slit by the pull of the pubovisceral (levator) muscle toward the pubis. The H, with lateral sulci, is clearest in the mid vagina. The upper vagina is wider and flatter and surrounds the cervix [L/E].
- Cast study (Pendergrass 1996, 39 women) [S, via A]: shapes were **parallel-sided, conical, heart and slug**; introitus 23.9-64.5 mm (stretched by casting). Parallel-sided casts were found mainly in nulliparous women [S].

---

## 3. Resting configuration in three positions

### 3.1 What is closed at rest (all positions, nulliparous adult, normal BMI)
- **Labia majora:** usually in **contact in the midline**, so the pudendal cleft is closed. "The labia are apposed in the midline forming the externally-visible pudendal cleft" (Radiopaedia) [S]. Bailey & Love: "the introitus tends to be open in parous women but otherwise appears closed by the apposing labia majora" [S]. I found no study that measures cleft closure by parity, age or BMI (gap); the parity effect is a textbook statement, not a measurement.
- **Labia minora:** at rest they usually **meet in the midline and cover the vestibule**. In about half of women they also **protrude beyond the closed labia majora**:
  - 45.1% on examination (Research Square preprint) [S]
  - 54% and 56% in two earlier studies [S]
  - about 56% (Lykkebo) [S, via A]

  Protrusion is usually under 2 cm (Motakef class I) [S, via A]. Typical protrusion is greatest in the **upper or middle third**, near the hood [E].
- **Clitoral hood** covers the glans in most women. Only the hood and sometimes the glans tip show in the top of the cleft [L].
- **Introitus:** closed. The vaginal walls are in apposition; the opening is a transverse or H-shaped slit (section 2.4). The hymenal ring or its remnants sit at the mouth. The posterior fourchette is a tight transverse fold in young nulliparous women; it "is more prominent in younger women, and often recedes after sexual activity and childbirth" [S].
- **Anus:** closed by resting sphincter tone, with radial perianal folds. It sits at the bottom of the natal cleft.

### 3.2 (a) Supine, legs together (hips and knees extended)
- **Orientation [E]:** going from standing to supine rotates the body about 90° about X. With a similar pelvic tilt, the vulvar surface normal that pointed down in standing now points **toward the feet**. The vulva, perineum and anus therefore face caudally and are **hidden between the thighs**. Seen from above (the ceiling), you see only:
  - the mons (convex, facing up and toward the feet);
  - the anterior commissure;
  - the top 1-3 cm of the closed cleft, with the hood and any protruding minora.
- **Thigh contact [E]:** the medial thighs press on the lateral faces of the labia majora, which **reinforces cleft closure** and squeezes any protruding minora into a flattened ribbon in the cleft. In most women of normal or higher BMI the medial thighs touch from the crotch down for several cm. A "thigh gap" under the vulva is mainly a lean-body finding, more likely with a wide intertuberous distance.
- **Perineum and anus:** they lie on the underside, close to the table. Body weight compresses the buttocks, which **flatten and spread laterally**; the **natal cleft is closed and compressed**; the anus is not visible.
- **Labia minora under the closed majora:** typically their free edges touch. Under the minora the vestibule is a narrow closed space a few mm high (a potential space) [E].

### 3.3 (b) Lithotomy (hips flexed about 90° or more, abducted about 30-45° each, knees flexed)
- **Pelvic rotation [E/L]:** flexing the hips past about 60-90° brings in **posterior pelvic tilt** (the lumbar spine flattens), roughly 15-30° beyond supine. With the buttocks at the edge of the table, the perineal surface **faces the examiner and slightly upward**. The anus now lies "below" the introitus in the examiner's view, and the whole strip from mons to anus is visible face-on.
- **Labia majora [E, mechanism L]:** the lateral skin of each labium majus is continuous with the medial thigh across the genitocrural fold. Colles' (membranous) fascia anchors laterally to the ischiopubic rami. Abduction drags the thigh skin laterally, so it:
  - pulls the lateral face of each labium majus outward;
  - **rotates the bolsters outward and flattens them** (the crest moves laterally and drops);
  - **opens the pudendal cleft**.

  Typical separation at mid-introitus in clinical photos is about **10-30 mm** in lean to normal-BMI women. With full labia majora or a high BMI they may stay nearly in contact until parted by hand [E]. The **interlabial sulci** come into view as shallow grooves lateral to the minora.
- **Labia minora [E]:** in nulliparous women they often **stay in contact**, still covering the vestibule like closed curtains. Sometimes they separate a few mm at the introitus. The hood still covers the glans.
- **Introitus [S/E]:** usually still **closed** in nulliparous women. In parous women the introitus **may gape**, showing a lumen 5-15 mm across with hymenal remnants (carunculae) and the lower posterior wall visible [E]. "Open introitus/non-coaptation at rest" is a recognised clinical sign, but there are no definition, diagnostic method or prevalence data (ICS abstract) [S].
- **Perineum:** becomes **taut and flatter**. Abduction stretches it transversely between the thighs, and hip flexion stretches it sagittally as the buttock skin is drawn toward the thighs. The fourchette is tensed into a sharp transverse edge [E/L].
- **Buttocks and natal cleft:** hip flexion makes the **infragluteal folds disappear** (the fold is a hip-extension skin crease). Combined with abduction, it **spreads the buttocks and opens the lower natal cleft**, exposing the anal verge and perianal skin. The gluteus maximus slides up off the ischial tuberosities in hip flexion, so the tuberosities become palpable through fat alone [L].
- **Adductor region:** the **adductor longus tendon stands out as a cord** at the upper end of the genitocrural fold, running from just below the pubic tubercle down the medial thigh. Gracilis forms a softer ridge behind it. The genitocrural fold becomes a stretched, shallow valley [L/E].
- **Mons:** with posterior tilt and hip flexion, any lower-abdominal pannus at higher BMI folds down over the upper mons, making the suprapubic crease deeper [E].

### 3.4 (c) Bearing down (Valsalva): summary (details in section 5)
Raised abdominal pressure pushes the pelvic floor and perineum **caudally and outward**:
- the perineum bulges and descends 1-3 cm;
- the levator hiatus area grows by about 25% on average in nulliparous women, and much more after vaginal birth or with "ballooning";
- the labia minora tend to part and the introitus may open a few mm;
- in parous women the anterior or posterior vaginal wall may reach the hymen;
- the anus descends and everts slightly.

Many nulliparous women **co-contract** (lift) instead of pushing on the first attempt (section 5.4).

### 3.5 Modifiers (all positions)

| Factor | Effect on resting 3D form | Evidence |
|---|---|---|
| Vaginal birth | Introitus open at rest more often; fourchette recessed or scarred; larger hiatus (section 5.5); perineal body may be scarred or shortened (or longer after a vaginal delivery than after a caesarean in one cohort); labia majora may sit less tightly | Bailey & Love [S]; Southern China cohort [S, via A]; hiatus data [S] |
| Age / menopause | Labia majora lose fat (lipoatrophy): **less plump, more lax, may retract inward**, so the cleft opens and the minora show more. Minora narrower (**17.9 ± 4.1 → 15.4 ± 4.7 mm** wide, pre- vs postmenopausal) and shorter with age (Kreklau r = -0.36). Perineum shorter with age (r = -0.10). Vestibule paler and thinner; introitus narrower. Mons may lose or gain fat with central adiposity | Basaran 2008 [S]; Kreklau [S]; clinical commentary [S] |
| BMI / body fat | **Labia majora length and introitus length increase with BMI** (Kreklau). Labium majus volume about **30 mL (normal BMI) vs 40 mL (overweight)**; mons about **200 vs 300 mL** (Seleem 2023) [S, via A]. Higher BMI gives fuller, more projecting majora, a deeper and more firmly closed cleft, a deeper interlabial sulcus, the vulva set deeper between the thighs, and thighs touching all the way down. Low BMI gives flatter majora (closer to skin folds), minora more visible, a possible thigh gap and a flatter mons with the bony pubis contour showing | Kreklau [S]; Seleem [S] |
| Labia minora size | The "width" (base to free edge) decides whether they protrude. Median about 15 mm; 90% under 26.5 mm [S] | Section 3.1 |

---

## 4. Cross-sectional anatomy (shapes a modeller can loft)

"Transverse" here means a slice **perpendicular to the vulvar long axis** (roughly coronal in standing). Each level is described from lateral to medial, surface first and then deep. Depths are from the local skin surface. All thicknesses are **[E]** unless tagged.

### 4.0 Tissue layers and components

- **Labia majora (each)**
  - Hair-bearing skin over a **fat body** in a fibroelastic sac.
  - The subcutaneous tissue has **two layers**: a superficial fatty layer continuous with **Camper's fascia**, and a deep membranous layer, **Colles' fascia**, continuous with **Scarpa's fascia** of the abdominal wall. Both contain **smooth muscle cells**, nerves and vessels [S].
  - Below the skin is a thin smooth-muscle layer, the **"dartos muliebris"** (tunica dartos labialis). It is the counterpart of the scrotal dartos and gives the skin its fine wrinkling [S].
  - The **round ligament of the uterus ends in the anterior fat** of the labium majus [L].
  - The fat body is the **Martius fat pad**: an elongated fibrofatty pad about 8-10 cm long and 2-3 cm wide, used as a surgical graft. It is supplied by the external pudendal vessels in front and the posterior labial (internal pudendal) vessels behind [L/S].
  - **Volume about 30 mL each** at normal BMI, about 40 mL when overweight (Seleem 2023) [S, via A]. **Width:height ratio falls from about 4 at the front to about 2 at the back** (wider and taller anteriorly) [S, via A].
  - The fat continues **anteriorly into the mons**. Posteriorly it tapers into the perineum, kept apart from the **ischioanal fat** by Colles' fascia and the perineal membrane [L].
- **Colles' fascia:** attaches **laterally to the ischiopubic rami** and **posteriorly to the posterior border of the perineal membrane**. It therefore forms a closed superficial perineal compartment whose lateral "seam" runs under the genitocrural fold [L]. In cross-section this gives each labium majus fat body a **teardrop shape**: a rounded bolster superficially, with a "stem" running deep and laterally to the ramus attachment [E].
- **Labia minora:**
  - **Skin folds without fat**: loose connective tissue **rich in elastic fibres and blood vessels**, and highly innervated [S]. The vascular core thickens with arousal (the minora roughly double to triple in diameter; Masters & Johnson) [S, via A].
  - The **lateral surface is lightly keratinised** (pigmented, with sebaceous glands and no hair) [S].
  - The **medial surface becomes non-keratinised** at **Hart's line**, "a variably distinct line of demarcation evident at the base of the medial aspect of each labium minus". It is the lateral boundary of the vestibule and shows as a colour and texture change to moist pink mucosa [S]. Posteriorly, Hart's line runs along the base of the minora round the fourchette; anteriorly it reaches the frenulum [S].
  - Thickness at rest [E/K, no study found]: **3-5 mm at the base**, **1-2 mm at the free edge**.
  - Anteriorly each labium minus splits into a **lateral limb** that joins the **hood (prepuce)** and a **medial limb** forming the **frenulum** under the glans [S, via A]. Posteriorly they join as the **frenulum of the labia (fourchette)** [S].
- **Vestibule:** the floor between Hart's lines, from the frenulum of the clitoris to the fourchette [S]. Non-keratinised mucosa about 1 mm thick [S]. It holds the urethral meatus, the introitus and hymen, and the openings of the Skene's (paraurethral) and Bartholin's ducts [S]. The **fossa navicularis** lies between the hymen and the fourchette [L].
- **Clitoral complex** (meta-analysis of 21 studies, Longhurst 2023) [S]:
  - **glans about 6.4 × 5.1 mm**
  - **body about 25.5 mm long × 9.0 mm wide**
  - **crura about 52.4 × 8.7 mm** (width range 2-13)
  - **bulbs about 52.0 × 10.3 mm**
  - **prepuce about 23.2 mm long** (5-40)

  MRI (Suh 2003): a "**wishbone-shaped**" clitoral unit lies **just anterior to the inverted V of the bulbs, which surround the urethra and vagina** [S]. O'Connell & DeLancey 2005 (unenhanced MRI, 10 nulliparous volunteers):
  - the axial plane shows the **body and its proximal continuation as the paired crura** best;
  - the bulbs, body and crura form one **erectile tissue cluster**, lying **ventral to the urethra and vagina** and making a **triangular complex** with them;
  - **MRI shows the true in-vivo position, while dissection specimens are rotated**;
  - the glans lies **caudal to the body** [S].

  The **body is bent ("boomerang"/elbow, angulus clitoridis)** into an ascending part near the symphysis and a descending part to the glans. The **suspensory ligament**, inserting into the pubic symphysis and linea alba, holds the bend [S]. No numeric angle was found (gap).
- **Bulbs of the vestibule:** lie **deep to the labia minora, not the labia majora**, directly on the inferior surface of the perineal membrane and lateral to the urethral and vaginal orifices. Their posterolateral surface is covered by **bulbospongiosus** [S]. Kenhub gives about 3 cm long; the meta-analysis gives about 5 cm [S].
- **Crura:** run along the **ischiopubic rami**, attached to them and covered by **ischiocavernosus** [L].
- **Bartholin's glands:** pea-sized, **0.5-1 cm** ("rarely exceed 1 cm") [S]. They sit at the **posterior end of the bulbs, posterolateral to the introitus**, in the superficial pouch under bulbospongiosus [L]. Ducts are **1.5-2.5 cm** long (sources differ) and open at **4 and 8 o'clock** in the groove between the hymen and the labium minus [S].
- **Perineal membrane:** a triangular sheet spanning the pubic arch, deep to the bulbs and crura. Its ventral part forms a complex with the compressor urethrae, vestibular bulb and levator ani; its dorsal part fuses toward the perineal body (MRI of 20 nulliparae) [S].
- **Perineal body:** a fibromuscular node between the lower vagina and the anal canal, into which bulbospongiosus, the superficial and deep transverse perinei, the external anal sphincter and puboperinealis insert [L]. Ultrasound in 22 nulliparae (Asfour 2019) [S]:
  - **height (craniocaudal) 22.5 ± 3.3 mm**
  - **length (anteroposterior) 17.4 ± 2.7 mm**
  - **mid-sagittal area 2.8 ± 0.38 cm²**

  In prolapse the values were 16.9 / 16.0 mm, and an area under 2.4 cm² is linked to posterior prolapse [S].

### 4.1 Level A: clitoral glans and hood (about 30-45 mm anterior to O)
- **Surface outline [E]**, lateral to medial:
  1. Thigh skin curves into a **shallow genitocrural groove**. At this level it merges up into the **inguinal crease**.
  2. The **labium majus** here is at its **widest and tallest** (anterior width:height ratio about 4) [S]. It is a broad, low, convex pad that blends upward into the mons with no sharp crest. Width about 25-35 mm each [E].
  3. The cleft between the majora is **shallow (5-10 mm)** and opens toward the anterior commissure.
  4. In the cleft is the **hood**: a rounded dome **about 10-20 mm wide** (no normative value found) [S, via A]. It is formed by the lateral limbs of the minora meeting over the glans.
- **Under the hood [S/E]:**
  - **Glans** about 5 mm wide in a small preputial pocket.
  - **Frenulum** (medial limbs of the minora) attaches to its underside.
  - **Body of the clitoris** (about 9 mm wide, about 25 mm long) runs **cranially and deep** from the glans toward the lower symphysis.
  - Two corpora cavernosa sit inside a tunica albuginea, separated by an incomplete septum, with the dorsal neurovascular bundles on the dorsal surface [L].
  - Depth from the skin: about 5-10 mm under the hood near the glans, rising to about 15-25 mm at the root under the mons fat [E].
- **Deep [E/L]:**
  - The **root of the clitoris** (where the body splits into the crura) lies **just below and behind the inferior border of the symphysis**, about 10-15 mm from the bone.
  - The suspensory ligament fans up to the symphysis.
  - At this level the bulbs begin as **two narrow strands just behind the body** (the pars intermedia / commissure of the bulbs).

### 4.2 Level B: urethral meatus (about 15-20 mm anterior to O)
- **Surface outline [E]** (in a closed, nulliparous, BMI 22 woman):
  1. **Genitocrural groove** at about X = ±40: a V-shaped crease 5-15 mm deep that deepens with BMI.
  2. **Labium majus**: the lateral slope is convex. The **crest** at about X = ±12-15 stands 12-20 mm proud of the vestibular floor.
  3. The **medial face is near-vertical and flat where it touches its partner**.
  4. The labium majus is about 20-30 mm wide. Its fat is about 10-18 mm thick under 1.5-2.5 mm of skin [E].
  5. The **interlabial sulcus** at about X = ±7-9 is a **narrow undercut groove**. In closed configurations its depth below the majus crest is about **10-20 mm** (deeper with fuller majora, 5-8 mm when lean or postmenopausal) [E]. I found no published sulcus depth (gap).
  6. The **labium minus** rises from the floor of the sulcus as a **fin 13-22 mm tall** (its "width"). It leans **medially** so its free edge meets its partner at the midline, roofing the vestibule. Its lateral face is pigmented, its medial face pink below Hart's line.
  7. **Vestibular floor**: about **8-14 mm wide** between the bases of the minora. The **meatus** is a 4-6 mm vertical slit or stellate opening, often on a slight mound. The **Skene's duct** openings are just lateral to it [L/E].
- **Deep [E/L]:**
  - **Urethra** about 6-8 mm in diameter, with its striated sphincter.
  - **Bulbs**: oval about 8-12 mm × 5-8 mm, at about X = ±8-12, **5-10 mm deep to the vestibular wall**, partly under the base of the minora, covered by thin bulbospongiosus.
  - **Crura**: oval about 8 mm, further lateral and deep at about X = ±25-35, **20-30 mm deep**, pressed against the ischiopubic rami under ischiocavernosus.
  - The **perineal membrane** spans from ramus to ramus deep to the bulbs.
  - **Colles' fascia** lines the deep face of the labium majus fat and attaches to the ramus, which sits roughly under the genitocrural fold.

### 4.3 Level C: introitus and hymen (O)
- **Surface outline [E]:**
  - The **labia majora are still full**, and taper slightly from here backward (width:height ratio heading toward 2) [S].
  - The **labia minora are lower here** (about 8-15 mm tall) and run back to meet at the fourchette.
  - The vestibule widens into the **introitus**: a transverse closed slit about 15-25 mm wide (Barnhart MRI introitus width 26 mm) [S] surrounded by the hymenal ring or its remnants.
  - The **Bartholin duct openings** are at 4 and 8 o'clock, just outside the hymen.
- **Deep [E/L]:**
  - **Collapsed vaginal lumen**: a transverse slit becoming an H shape further up.
  - Vaginal wall about 3-5 mm thick [L/E].
  - **Posterior ends of the bulbs** lie lateral to the introitus, with the **Bartholin glands** (5-10 mm) posterolateral to them, about 8-15 mm deep [E].
  - The **bulbospongiosus** encircles the introitus laterally.
  - The **puboperineal and puborectal parts of the levator ani** lie about 10-20 mm lateral to the vaginal walls. They form the **levator hiatus**, whose area is **11.25 cm²** at rest in nulligravid women (section 5).

### 4.4 Level D: perineum (between the fourchette and the anus)
- **Surface:**
  - The labia majora have faded into the perineal skin. Their posterior ends "terminate 3-4 cm anterior to the anus" [S].
  - The skin has a midline **raphe**.
  - In standing or supine-legs-together the perineum is the floor of a **deep groove**, with the medial thighs and buttocks closing over it from both sides. Its depth below the line joining the tops of the thighs is about 20-50 mm, depending on BMI [E].
  - In lithotomy it is a taut, nearly flat or slightly convex strip [E].
- **Deep [S/E]:**
  - **Perineal body** about 22 mm tall × 17 mm front to back [S].
  - Its centre lies about 10-15 mm under the skin [E].
  - The **superficial transverse perinei** run laterally to the **ischial tuberosities**, which lie about 55-60 mm from the midline [S] and 20-40 mm deep under the skin of the thigh-buttock junction [E].
  - Lateral to the perineal body the **ischioanal fossae** begin: pyramids of fat bounded by the levator ani medially and the obturator internus laterally [L].

### 4.5 Level E: anus
- The anal verge is a puckered radial-fold zone about 15-25 mm across [E] at the bottom of the natal cleft.
- The external anal sphincter (EAS) is much thicker posteriorly than anteriorly: **24.7 ± 4.6 vs 6.6 ± 1.7 mm** in the caudal third (10 nulliparae) [S, via A]. Anal canal length about 30 mm [S, via A].
- In standing the canal points **up and forward** to the anorectal junction. There the puborectalis sling makes an anorectal angle of **100 ± 1° at rest, 70 ± 2° at squeeze and 120 ± 2° on defecation** (dynamic MRI of asymptomatic women) [S].
- Each **ischioanal fossa** is filled with fat about 40-60 mm deep [E/L]. The **anococcygeal body** runs back about 3-4 cm to the coccyx [L/E].

### 4.6 Midsagittal section (front to back), for checking the profile [E/L]
1. **Lower abdominal skin and fat** → suprapubic crease.
2. **Mons fat**, 25-35 mm thick at BMI 22, over the **symphysis** (about 40 mm tall, tilted).
3. **Clitoral body** under the mons and hood, bent at the elbow, with the suspensory ligament running up to the symphysis.
4. **Glans** under the hood → **vestibule** (meatus).
5. The **urethra** (3.5-4 cm) runs **up and back, embedded in the anterior vaginal wall** to the bladder neck. The bladder neck sits behind the lower-middle symphysis [L].
6. **Introitus** → **vagina**, distal third heading cranially, then the upper part bending back over the levator plate to the cervix.
7. **Perineal body wedge** (apex up), between the lower posterior vaginal wall and the anal canal.
8. **Anal canal** (about 3 cm, pointing up and forward) → anorectal junction.
9. **Anococcygeal body / levator plate** → **coccyx**.
10. **Natal cleft skin** over the coccyx and sacrum.

### 4.7 Thickness summary table (resting, reference woman) [E unless tagged]

| Structure | Value | Basis |
|---|---|---|
| Labia majora skin (epidermis + dermis) | 1.5-2.5 | high-frequency ultrasound measures vulvar epidermis and dermis (range not obtained) [S]; [E] value |
| Labium majus fat thickness (mid) | 10-18 (lean 5-8, obese 20-30+) | from Seleem volumes: 30 mL ≈ 85 × 25 × 27 mm ellipsoid [E] |
| Labium minus thickness | base 3-5, edge 1-2 | no study [E] |
| Labium minus width (base to edge) | median 15, mean 13-22, 90% under 26.5 | [S] |
| Vestibular mucosa | about 1 (epithelium) | [S] |
| Interlabial sulcus depth below majus crest | 10-20 (5-8 lean/postmenopausal, 20-30 obese) | no study [E] |
| Vestibular floor depth below majus crests (closed) | 12-20 | [E]; about 5-10 in lithotomy |
| Bulb depth under vestibular wall | 5-10 | [E] |
| Crus depth | 20-30 | [E] |
| Clitoral body depth | 5-10 distal → 15-25 at root | [E] |
| Bartholin gland depth | 8-15 | [E] |
| Perineal body centre depth | 10-15 | [E]; body size [S] |
| Mons soft tissue over symphysis | 15-25 lean; 25-40 normal; 40-80 obese | mons adipometer cut-off over 15 mm = "significant fat" [S, via A]; monal "height" (caliper, multiparous BMI 18-30) **4.81 ± 0.88 / 5.15 ± 0.93 cm** [S] |
| Ischial tuberosity soft-tissue cover (unloaded) | 20-40 | [E] |

---

## 5. Bearing down (Valsalva): what moves, by how much, and what you see

### 5.1 Translabial / transperineal ultrasound (levator hiatus)
- **Nulligravid women** (Dietz et al. 2005, 52 Caucasian women aged 18-24, 3D translabial US) [S]: hiatal area **at rest 11.25 cm² (6.34-18.06)** → **on Valsalva 14.05 cm² (6.67-35.01)**. That is about +25% on average, with a few young nulligravid women already above 25 cm².
- **Hiatal AP diameter** (normal nulliparae, one table, imaging method unclear) [S]: **45.8 mm at rest, 48.3 mm on Valsalva, 41.7 mm on contraction**. In pregnancy at 20 weeks, the 2D AP diameter was 5.0 vs 5.7 cm in women later delivered by operative vs normal delivery [S]. The transverse diameter is typically about 35-40 mm at rest [L, not re-verified].
- **Ballooning** (Dietz, Shek, De Leon, Steensma 2008, UOG 31:676-80): over **25 cm² on Valsalva** = abnormal distensibility, set by ROC against prolapse [S]. Grades from the companion ICS abstract (set on clinical experience) [S]:

  | Grade | Valsalva hiatal area |
  |---|---|
  | Mild | 25-29.9 cm² |
  | Moderate | 30-34.9 cm² |
  | Marked | 35-39.9 cm² |
  | Severe | 40 cm² and over |

  Clinical equivalent (Gerges, Kamisan Atan, Shek, Dietz 2013), **genital hiatus + perineal body on Valsalva** [S]:

  | Grade | Gh + Pb |
  |---|---|
  | Mild | 7.0-7.99 cm |
  | Moderate | 8.0-8.99 cm |
  | Marked | 9.0-9.99 cm |
  | Severe | 10 cm or more |
- **Bladder neck descent** (BND, rest to Valsalva) [S]:
  - healthy nulligravid women: **mean 17.3 mm (range 1.2-40.2)**;
  - another nulliparous series: **16.55 ± 7.75 mm**;
  - cut-offs of 20, 25 and 30 mm have been proposed for hypermobility; **25 mm** came from ROC (Naranjo-Ortiz & Dietz).
  - BND depends on bladder filling, position and effort.
- **Clinical urethral mobility** (Q-tip test): a change in urethral axis angle of **over 30°** on straining is the classic hypermobility threshold [L].

### 5.2 Dynamic MRI (perineal / anorectal descent)
- **10 healthy nulliparous volunteers** (age 22-40) [S]:
  - anorectal junction about **5 mm above the pubococcygeal line at rest** (-5.3 ± 9.9 mm);
  - **about 30 mm below it at maximal straining** (-29.9 ± 10.3 mm), i.e. about **25 mm of descent**;
  - the **bladder base went below the PCL in 6 of 10** healthy women on maximal straining.
- **Descending perineum syndrome:** ARJ descent over 2.5 cm from the PCL [S]. Published dynamic-descent cut-offs vary from 2 to 4 cm [S]. Excessive descent and small rectoceles are **common in asymptomatic women** [S]. The ARJ sits lower in older asymptomatic women [S].
- **Clinical perineal descent** (perineometer, position of the perineum at the anus relative to the ischial tuberosities, left lateral) [S]: 2 cm of descent, compared with 0 cm, goes with more incontinence and prolapse.

### 5.3 POP-Q exam numbers (cm)
| Measure | Nulliparous | Notes |
|---|---|---|
| Genital hiatus gh (meatus to posterior hymen) | **2.2 ± 0.5** (Peru) [S]; MRI 2.7 ± 0.6 (younger) vs 3.5 ± 0.6 (older nulliparae) [S] | Gh and pb are **larger on maximal strain than at rest** (multicentre reliability study) [S] |
| Perineal body pb (posterior hymen to mid-anus) | **2.3 ± 0.5** (Peru) [S] | Another urogynaecology source calls under 3 cm "short" and over 5 cm "long" [S]. Prolapse cohort pb 3.34 ± 0.9, gh 3.59 ± 1.3 [S] |
| Total vaginal length | 8.1 ± 1.4 (Peru) [S] | |

### 5.4 Effort quality: co-activation
- In 50 nulliparae at 36-38 weeks, **22 co-activated** the levator (the hiatus got smaller) on the first Valsalva; **11** still did after instruction (Örnö & Dietz) [S].
- Co-activation **reduces measured descent** and is a major confounder [S].
- For the simulation: an untrained or anxious nulliparous woman told to "bear down" may **lift and narrow** the introitus and anus instead of bulging them [E].

### 5.5 Nulliparous vs after vaginal birth [S]
- During pregnancy the Valsalva hiatal area rises about **29%** from the first to the third trimester.
- **Shek & Dietz 2009** (follow-up about 5.3 months postpartum):
  - Valsalva hiatal area **-8.5% after caesarean**;
  - **+6% after vaginal delivery without avulsion**;
  - **+28% with levator avulsion**.

  Mean postpartum Valsalva area by group:

  | Group | Postpartum Valsalva hiatal area |
  |---|---|
  | Vaginal delivery with avulsion | 25.46 cm² |
  | Vaginal delivery without avulsion | 22.61 cm² |
  | Caesarean | 19.13 cm² |
- **Recovery:** the hiatus partly recovers over 6-12 months (about -3.5 cm² on Valsalva over the first 6 months after vaginal delivery), but **does not return to nulliparous size after vaginal birth**.
- **"Microtrauma"** is defined as a peripartum rise in Valsalva hiatal area of over 20% that ends at 25 cm² or more.
- **Levator avulsion** after a first vaginal birth occurs in about 13-36% of women in different series [L].

### 5.6 Posture effects on straining [S]
- **Standing vs supine** (pilot, 14 women): hiatal area **at rest 22.85 vs 25.13 cm²** (not significant), **on Valsalva 27.39 vs 30.58 cm²** (p = 0.01).
- Women with stage ≥2 prolapse: **33.5 vs 42.0 cm²** (supine vs upright strain).
- Prolapse is graded higher in a 45° birthing chair than in dorsal lithotomy.
- So gravity adds to straining. Lithotomy behaves roughly like supine [E].

### 5.7 What is visible externally on Valsalva: an animation recipe [E, built on the numbers above]
Drive everything with one effort value v (0-1), multiplied by a per-person "compliance" factor:
- nulliparous: 1;
- parous without avulsion: about 1.1;
- avulsion or ballooning: 1.3-2.0;
- co-activation: negative v (the tissue lifts).

1. **Perineum and anus descend** caudally and outward along the outlet normal, by about **10-25 mm in nulliparae** (MRI ARJ about 25 mm; the skin moves less than the ARJ) and **20-40 mm in parous or ballooning cases**. The perineum goes from flat or concave to **convex (bulging)**. The anal verge everts slightly and its radial folds flatten.
2. **Levator hiatus** grows from about 11 to 14 cm² in nulliparae (×1.25) and to **over 25 cm²** with ballooning. Externally the **genital hiatus (gh) widens by about 0.5-1 cm** in nulliparae, more in parous women.
3. **Labia minora part** a few mm. The **introitus may open slightly** (0-5 mm in nulliparae; 5-20 mm in parous women).
4. **Anterior wall (urethrovesical) bulge:** BND about 17 mm on average in nulliparae. The meatus rotates and moves posteriorly-inferiorly. In parous women a cystocele can reach or pass the hymen.
5. **Posterior wall / perineal body bulge:** a rectocele appears as a bulge of the lower posterior wall at the hymen. Small rectoceles are common even without symptoms.
6. **Labia majora** are pushed slightly apart by the descending floor. **Mons and clitoris move little**, because they are anchored to the symphysis.
7. **Release:** the tissues return within about 1-2 s. In ballooning they settle back more slowly.

---

## 6. Surface form of the surrounding region

### 6.1 Mons pubis
- **Shape:** an **inverted-triangle fat pad** over the symphysis and pubic bodies, convex in both directions.
  - The **upper border** is the suprapubic crease or the upper edge of the hair.
  - The **lateral borders** run down and in along the inguinal creases and converge at the **anterior commissure**, where the mons divides into the labia majora [L].
- **Proportions** (older normal-weight study / Seleem 2023) [S]: the mons "height" (projection) is about **¾ of its length and ½ of its width**.
- **Caliper dimensions** (lithotomy, 194 multiparous women, BMI 18-30) [S]:
  - **monal height** (anterior surface of the symphysis to the top of the mons) about **4.8-5.2 cm**;
  - **monal width** (between the merging borders with the abdominal fat) about **11.2-11.6 cm**.
- **Triangle base 16 ± 2 cm, height 13 ± 2 cm** (15 women plus 13 cadavers) [S].
- **Volume** about **200 mL (normal BMI) vs 300 mL (overweight)**, about 6.8-7 times one labium majus [S, via A].
- **Ptosis:** the Regnault-type grades run from 0 (none) to **3, where the pubic mound hangs below the vulvar commissure** [S]. El-Khatib 2011 grades by fat deposit and degree of ptosis [S].
- **Profile in standing [E]:** the anterior face is tilted about 20-40° from vertical, facing forward and slightly down. The lower mons rolls into the anterior commissure through a smooth concave-convex S. In a lean woman the profile follows the bony symphysis closely. At high BMI it becomes a forward-projecting cushion and may be overhung by a lower-abdominal fold.
- Pubic hair (Tanner V) covers the mons and the lateral labia majora. Hair is coarser and denser on the mons, sparser on the majora and absent on the minora and vestibule [L].

### 6.2 Inguinal crease, genitocrural fold, adductor region
- **Inguinal crease:** where the lower abdominal wall meets the thigh, running from near the ASIS down and medially to the pubic tubercle region [S/L]. It continues as the **genitocrural fold**, the crease between the labium majus and the medial thigh. That fold runs posteriorly along the lateral edge of each labium majus toward the perineum and fades into the **medial end of the infragluteal fold** near the ischial tuberosity [L/E].
- **Underneath:** the genitocrural fold overlies the line where Colles' fascia attaches to the **ischiopubic ramus**, and the **adductor origins**:
  - adductor longus from the pubic body just below the tubercle;
  - gracilis and adductor brevis from the inferior pubic ramus;
  - adductor magnus from the ischiopubic ramus and the tuberosity [S/L].
- The skin of the upper medial thigh is supplied by the femoral branch of the genitofemoral nerve [S].
- **Positions [E/L]:**
  - Legs together: the fold is a **closed crease**; the thigh bulges against the labium majus.
  - Lithotomy/abduction: the fold opens into a **stretched valley**, the **adductor longus tendon** stands out as a cord at its anterior-superior end, and the gracilis edge shows behind it.

### 6.3 Inner (medial) thigh
- **Contour [E/L]:** just below the crotch the medial thigh carries a **subcutaneous fat bulge** (gluteofemoral depot) that rounds the thigh medially. It tapers toward the knee, where the medial knee fat pad forms a second small bulge.
- In standing and supine-legs-together, **the medial thighs contact each other** below the vulva for a variable length. The contact is longest at higher BMI. A gap needs a lean build and/or a wide pelvis.
- **Fat thickness:** women have **thicker subcutaneous fat than men at every site**, thickest on the **buttocks and the posterior, medial and anterior thigh** (ultrasound, 66 women aged 20-25) [S]. Values [E]: medial thigh about 15-30 mm at BMI 20-25, 35-60 mm when obese. One Japanese ultrasound series of buttock/abdomen skinfold values gives about **10 mm in the early 20s, up to 23.8 mm in the late 20s and about 33.6 mm in the 50s** (rear-side site) [S]. Methods vary.

### 6.4 Buttocks, infragluteal (gluteal) fold, natal cleft
- **Buttock:** a rounded mass of gluteus maximus plus a thick subcutaneous fat layer (the main female gluteofemoral depot). Maximum projection is at about the level of the greater trochanter or lower [L].
- **Infragluteal fold** (MRI + cadaver 2021; plastic surgery ligament studies) [S]:
  - a **fibrous band from the ischium, sacrum and coccyx** whose fibres **reach the dermis of the medial third** of the fold;
  - an **infragluteal crease ligament** defines the inferior border of the buttock and fuses with the crease medially;
  - the crease is made by the **posterior horizontal skin crease of the hip and overlying fat, not by the lower border of gluteus maximus**, which **crosses the fold obliquely**;
  - dense dermal collagen networks lie in a "beehive" pattern.
- **For modelling [E]:** the fold is **deepest medially** (near the ischial tuberosity and perineum) and **fades laterally**. It **deepens with hip extension** and **disappears with hip flexion** (sitting, lithotomy).
- **Natal (intergluteal) cleft** [S]:
  - starts at the **sacral glabella** (about S3-S4) and deepens toward the anus;
  - one mechanical study measured **9.1 ± 3.4 mm at the top rising to a maximum of 62.6 ± 10.4 mm** near the bottom;
  - caliper depth in volunteers **21.1 mm** (vs 27.1 in pilonidal patients);
  - depth depends on where and how it is measured.

  In standing its walls **touch**. The anus lies at its lower end, about 4 cm from the coccyx tip [L].
- **Positions [E]:**
  - Supine: the buttocks flatten and spread under body weight, and the cleft is compressed shut.
  - Lithotomy: the hips flexed and abducted **spread the lower cleft open** and the folds vanish; the buttock skin stretches over the ischial tuberosities, rounding the posterior perineum.
  - Prone or standing: the cleft is closed and the folds are clear.

### 6.5 Bony outlet under the soft tissue
- **Intertuberous distance** about **11-12 cm**; **subpubic angle about 87-90°** in women [S] (section 2.3).
- The **ischial tuberosities** lie about 20-40 mm under the skin at the medial end of the gluteal fold [E].
  - In standing they are covered by gluteus maximus.
  - In hip flexion the muscle slides up and they are covered only by fat, skin and a bursa [L].
- The **coccyx tip** is about 15-30 mm deep to the natal cleft skin, about 4 cm behind and above the anus [L/E].

### 6.6 How body fat percentage and distribution change the whole region
- **Pattern:** premenopausal women store fat preferentially in the **gluteofemoral subcutaneous depot** (buttocks, hips, thighs), driven by **oestrogen** from puberty. After menopause the distribution shifts toward abdominal visceral fat [S]. The mons and labia majora behave as part of this lower-body subcutaneous fat [L/E].
- **Scaling rules for the model [E]**, with BMI or body-fat % as the driver:
  - **Mons fat thickness:** about +1.5-2 mm per BMI unit above about 20 (consistent with A's prior and the Seleem volume ×1.5 for overweight).
  - **Labium majus volume:** about 30 mL at BMI 22, about 40 mL at BMI 27, about 50+ mL when obese. More volume means more projection, a deeper cleft and sulcus, and a more firmly closed cleft. Labia majora length also increases with BMI [S].
  - **Medial thigh and buttock fat:** scale with BMI. Thigh contact lengthens; the natal cleft and the perineal valley deepen; the vulva sits **deeper** between the thighs, so in supine-legs-together less of the vulva shows.
  - **Low body fat** (athletic, about 15-18% body fat): flat mons with the pubic bone contour visible; majora as lean folds with an open or barely closed cleft; minora more visible; adductor tendon visible even in neutral; thigh gap; shallow gluteal folds defined by muscle.
  - **Postmenopausal:** lower labia majora volume (lipoatrophy) whatever the BMI; abdominal fat increases.

---

## 7. Placement dimensions (summary)

| Distance / angle | Typical | Range / SD | Source |
|---|---|---|---|
| Mons top border to anterior commissure (skin) | about 80-110 | body-size dependent; triangle height 13 ± 2 cm reported | [E]/[S] |
| Anterior commissure to glans | about 20-30 | n/a | [E] |
| Glans (base) to urethral meatus | 22-28 | 16-45 | Kreklau [S], Lloyd [L] |
| Meatus to posterior hymen (gh) | 22-27 at rest | +0.5-1 cm on strain | [S] |
| Fourchette to anal verge | 21-31 | 3-55 | Kreklau [S], Lloyd [L] |
| Fourchette to anus centre (AGD-AF) | 32-38 | SD 6-9 | [S] |
| Anus centre to clitoris (AGD-AC) | 80-84 | SD 10-13 | [S] |
| Anus to coccyx tip | about 40 | n/a | Gray's [L] |
| Labia majora length | 80-93 | 70-120 (12-180 extremes) | [S]/[L] |
| Labia minora length / width | 42-60 / 13-22 | 6-100 / 5-50 | [S] |
| Intertuberous distance | 112-122 | ±10-12 | [S] |
| Subpubic angle | 87-90° | ±7° | [S] |
| Width of perineum at the interischial line, skin crease to skin crease | about 60-90 | BMI-dependent | [E] (intertuberous minus the soft-tissue cover of the tuberosities on each side) |
| Perineal body (US) height × AP length | 22.5 × 17.4 | ±3 | [S] |
| Levator hiatus area rest / Valsalva (nulligravid) | 11.25 / 14.05 cm² | 6.3-18 / 6.7-35 | [S] |
| Vaginal axis: distal / mid / upper segment | about 90° / 72° / 41° to the AP axis (supine MRI, see 2.4) | ±11-22° | [S] reading [E] |
| Lower-to-upper vaginal bend | about 130-140° interior | n/a | [E/L] |
| Vestibular floor below labia majora crests (closed) | 12-20 | lean 5-10, obese 25+ | [E] |
| Natal cleft depth | 20-60 (deepening caudally) | n/a | [S] |
| Mons projection over symphysis | 25-50 | lean 15, obese 80 | [S]/[E] |
| Anal canal length | about 30 | n/a | [S, via A] |
| Anorectal angle rest / squeeze / strain | 100° / 70° / 120° | ±1-2 SEM | [S] |

---

## 8. Suggested per-person (seeded) parameters and posture drivers [E]

**Per person (stable, seeded by CID):**

| Parameter | Distribution |
|---|---|
| Labia majora volume | N(30 mL, 6) at BMI 22, scaled ×(1 + 0.06·(BMI − 22)); ×0.7 postmenopausal |
| Labia majora length | N(85, 12) mm, +1.5 mm per BMI unit |
| Anterior:posterior labia majora width:height ratio | 4 → 2 |
| Labia minora length | N(50, 16) mm, clamp 20-100 |
| Labia minora width (protrusion) | lognormal, median 15, 90th percentile 26 mm |
| Labia minora left/right asymmetry | ±10-25% |
| Labia minora thickness | base 3-5 mm, edge 1-2 mm |
| Labia minora widest third | upper / middle / lower / uniform |
| Hood width | 10-20 mm |
| Glans | 4.6-6.4 × 5 mm |
| Glans–meatus distance | N(25, 7) mm |
| Fourchette–anus distance | N(33, 8) mm |
| Intertuberous distance | N(118, 11) mm |
| Subpubic angle | N(88, 7)° |
| Vaginal segment angles | as in 2.4 ± SD |
| Mons thickness | f(BMI) |
| Medial thigh fat | f(BMI) |
| Buttock fat | f(BMI) |
| Parity state | nulliparous / vaginal birth (with or without avulsion) / caesarean |
| Hiatal compliance | from parity state (section 5.5) |
| Co-activation tendency | probability about 0.2-0.4 in nulliparae |

**Posture drivers (per frame):**

| Driver | Range | Effect |
|---|---|---|
| `hipFlex` | 0-110° | Posterior pelvic tilt about 0.25 × hipFlex beyond 45° (up to about 15-30°); gluteal folds fade from about 30° of flexion and are gone by 90°; buttock skin stretches over the tuberosities |
| `hipAbd` | 0-45° per side | Lateral pull on the genitocrural fold, so the labia majora separate by about k·hipAbd (k about 0.4-0.7 mm per degree, reduced by labia majora volume); perineum stretched transversely; adductor longus cord appears; lower natal cleft opens when combined with flexion |
| `gravity` | direction | Standing vs supine changes descent on strain by about 10% (section 5.6) |
| `valsalva` | v in [-0.3, 1] | Section 5.7 |
| Thigh contact constraint | n/a | Closes the cleft and flattens protruding minora when hipAbd is about 0 |

---

## 9. Not found / unverified (to check if the search budget allows later)
- Interlabial sulcus depth, labia minora thickness (base and edge), hood width, and clitoral body angle in degrees: **no measurements found**. The values here are [E].
- **Labia majora separation in mm** in supine vs lithotomy, and how cleft closure varies with parity, age or BMI: no study found (only textbook statements).
- Full tables not opened: Lloyd 2005 (BJOG 112:643-6), Kreklau 2018, Seleem 2023 (Aesthet Surg J 43:1002, 27 vulvar dimensions with volumes), Bowen 2022 (3D MRI clitoral morphometry in 22 nulliparae), Suh 2003 (J Urol 170:138), Whang 2011 (Korean MRI, vestibular bulb width and labium minus thickness pre/post menopause), Brandon/DeLancey 2009 (perineal membrane MRI), Luo 2016 (segment-angle mapping).
- Transverse levator hiatus diameter in nulliparae: recalled, not verified.
- Mons fat thickness by CT/MRI versus BMI: none found (only caliper and adipometer data).
- Henry, Parks & Swash 1982 perineometer normal values: not obtained.

---

## 10. Sources (as reached through search this session)
- Dietz HP et al. 2005, biometry of the pubovisceral muscle and levator hiatus, 52 nulligravid women: https://pubmed.ncbi.nlm.nih.gov/15883982
- Dietz HP, Shek KL, De Leon J, Steensma 2008, ballooning of the levator hiatus (UOG 31:676-80): https://researchers.westernsydney.edu.au/en/publications/ballooning-of-the-levator-hiatus/ ; grading abstract: https://www.ics.org/Abstracts/Publish/45/000434.pdf
- Gerges, Kamisan Atan, Shek, Dietz 2013, ballooning on clinical exam: https://researchers.westernsydney.edu.au/en/publications/how-to-determine-ballooning-of-the-levator-hiatus-on-clinical-exa/
- Shek & Dietz 2009, effect of childbirth on hiatal dimensions: https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_67274130 ; postpartum recovery: https://pubmed.ncbi.nlm.nih.gov/25730212/ ; review: https://link.springer.com/content/pdf/10.1007/s00192-022-05354-8.pdf ; microtrauma: https://link.springer.com/article/10.1007/s00192-021-04783-1
- Bladder neck descent in nulligravid women: https://www.ics.org/Abstracts/Publish/41/000039.pdf ; nulliparous table: https://pmc.ncbi.nlm.nih.gov/articles/PMC7221480/table/table4-0300060520920393 ; normal bladder neck anatomy: https://www.springermedizin.de/what-is-normal-bladder-neck-anatomy/8149676
- Co-activation: https://pubmed.ncbi.nlm.nih.gov/30353589/ ; https://zendy.io/title/10.1002/uog.4082
- Hiatus, standing vs supine: https://link.springer.com/article/10.1007/s00192-024-05802-7 ; https://www.springermedicine.com/prolapse-assessment-supine-and-standing-do-we-need-different-cut/20625880
- Dynamic MRI in healthy nulliparae and perineal descent: https://pmc.ncbi.nlm.nih.gov/articles/PMC3520173 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC6003834 ; https://openaccess.sgul.ac.uk/id/eprint/117136/1/jcm-14-00548.pdf
- POP-Q in nulliparae (Peru): https://www.redalyc.org/pdf/3234/323438596002.pdf ; perineal body thresholds: https://pmc.ncbi.nlm.nih.gov/articles/PMC7270988 ; https://link.springer.com/article/10.1007/s00192-019-04166-7 (Asfour 2019, perineal body US)
- Luo, Betschart, Ashton-Miller, DeLancey 2016, vaginal shape on MRI: https://pmc.ncbi.nlm.nih.gov/articles/PMC4916004
- Barnhart et al. 2006, baseline vaginal dimensions: https://pubmed.ncbi.nlm.nih.gov/16478763/
- H-shaped collapsed vagina (Radiographics 2021): https://pubs.rsna.org/doi/10.1148/rg.2021210018
- Bailey & Love (introitus open in parous women): https://www.wrh.ox.ac.uk/publications/1259486 ; ICS "open vagina" abstract: https://www.ics.org/Abstracts/Publish/452/eposter/603.pdf
- Labia minora protrusion prevalence: https://www.researchsquare.com/article/rs-2251386/v1
- Kreklau et al. 2018 (normal vulva, 657 women): https://pubmed.ncbi.nlm.nih.gov/29940085/ ; https://obgyn.onlinelibrary.wiley.com/doi/10.1111/1471-0528.15387 ; press summaries: https://www.news-medical.net/news/20180702/Anything-goes!-the-shape-of-your-vulva-is-unique-and-normal-say-scientists.aspx
- Lloyd et al. 2005 (citation): https://www.aisia.org/wp-content/uploads/2016/11/Lloyd_2005_absit.pdf ; https://www.psychologytoday.com/us/blog/how-we-do-it/201504/does-size-matter-for-women
- Basaran et al. 2008 (pre/postmenopausal genitalia): https://pubmed.ncbi.nlm.nih.gov/18781487/
- Crouch et al. 2011 (labial reduction seekers): https://pubmed.ncbi.nlm.nih.gov/21883873/
- Anogenital distance: Murcia https://pmc.ncbi.nlm.nih.gov/articles/PMC3562168 ; Crestani https://hal.sorbonne-universite.fr/hal-03276391v1/document ; Kavanagh 2026 (BMC Women's Health) via the same search
- Longhurst et al. 2023/2024, meta-analysis of clitoral anatomy: https://openaccess.sgul.ac.uk/id/eprint/115779/1/Clinical%20Anatomy%20-%202023%20-%20Longhurst%20-%20Beyond%20the%20tip%20of%20the%20iceberg%20%20A%20meta%E2%80%90analysis%20of%20the%20anatomy%20of%20the%20clitoris.pdf
- O'Connell & DeLancey 2005, clitoral MRI: https://pubmed.ncbi.nlm.nih.gov/15879834/ ; O'Connell, Sanjeevan, Hutson 2005 review: https://pmc.ncbi.nlm.nih.gov/articles/PMC1283096 ; O'Connell et al. 1998: https://pubmed.ncbi.nlm.nih.gov/9598482/
- Suh et al. 2003, MRI of genitalia pre/post menopause: https://www.qxmd.com/r/12796666 ; Bowen 2022 3D clitoral MRI: https://www.springermedicine.com/magnetic-resonance-imaging/magnetic-resonance-imaging/3d-quantitative-analysis-of-normal-clitoral-anatomy-in-nulliparo/20629614 ; Whang 2011: https://koreascience.or.kr/article/JAKO201131263124707.page
- Clitoral body bend and suspensory ligament: https://link.springer.com/article/10.1007/s00261-025-05179-1 ; https://www.fgmcri.org/media/uploads/Academic%20Papers/longhurst_general_2023.pdf
- Vestibular bulbs: https://www.kenhub.com/en/library/anatomy/bulb-of-vestibule ; https://radiopaedia.org/articles/vestibular-bulb
- Perineal membrane MRI (Brandon/DeLancey 2009): https://pubmed.ncbi.nlm.nih.gov/19375575 ; Pipitone 2022: https://pmc.ncbi.nlm.nih.gov/articles/PMC9344198
- Bartholin gland: https://www.aafp.org/pubs/afp/issues/2003/0701/p135.html ; https://www.ncbi.nlm.nih.gov/books/NBK532271/
- Labia majora layers, dartos, Martius pad: https://www.elsevier.com/resources/anatomy/integument/subcutaneous-tissue/subcutaneous-tissue-labium-majus-left/21069 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC3312145 ; https://wikidoc.org/index.php/Labium_majus
- Labia minora histology and Hart's line: https://tales.nmc.unibas.ch/en/histology-12/haut-und-anhangsorgane-anatomische-mikroskopie-49/labia-minora-307 ; https://www.pathologyoutlines.com/topic/vulvaanatomy.html ; vestibule: https://www.wikiwand.com/en/articles/Vulval_vestibule
- Labia majora fat volume, augmentation: https://dx.doi.org/10.1093/asj/sjx056 ; Seleem et al. 2023: https://academic.oup.com/asj/article/43/9/1002/7126337
- Labia majora ageing (ESOLANE trial): https://link.springer.com/article/10.1007/s00192-025-06094-1
- Mons dimensions: https://bmcpregnancychildbirth.biomedcentral.com/articles/10.1186/s12884-024-06667-w ; mons ptosis: https://www.springermedizin.de/mons-pubis-ptosis-classification-and-strategy-for-treatment/8245310 ; https://www.researchgate.net/publication/44902347_Measurements_and_Aesthetics_of_the_Mons_Pubis_in_Normal_Weight_Females
- Pelvimetry: https://pmc.ncbi.nlm.nih.gov/articles/PMC10414616 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC3982292/table/T2 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC5768563/table/T1
- Natal cleft depth: https://pubmed.ncbi.nlm.nih.gov/40151010/ ; https://read.qxmd.com/read/19502869/natal-cleft-deeper-in-patients-with-pilonidal-sinus-implications-for-choice-of-surgical-procedure ; https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11880740/
- Infragluteal fold: https://link.springer.com/article/10.1007/s00276-020-02636-y ; https://link.springer.com/article/10.1007/s00266-013-0228-8
- Subcutaneous fat by site and sex: https://www.jstage.jst.go.jp/article/ahs/16/4/16_4_167/_article ; https://pmc.ncbi.nlm.nih.gov/articles/PMC11869708/
- Gluteofemoral fat and oestrogen: https://pmc.ncbi.nlm.nih.gov/articles/PMC2819700 ; https://pubmed.ncbi.nlm.nih.gov/20065965/
- Inguinal / groin anatomy: https://anatomy.ttuhscep.edu/schemes/thigh_tables.html ; https://en.wikipedia.com/wiki/Groin
- Companion file: `A_dimensions.md` (same folder), for surface dimensions with its own tags; numbers marked "via A" come from it.
