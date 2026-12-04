# C. Soft-tissue mechanics and real-time simulation for the adult female pelvic surface region

Research notes for a phone-browser (JavaScript, WebGL) touch-and-drag soft-tissue simulation of the mons, labia majora and minora, vestibule rim, perineum, inner thighs and buttocks, with per-person behaviour driven by body fat and age. All internal units are SI (m, kg, s, Pa) unless stated.

Compiled 2026-12-04.

## 0. How to read this file (evidence levels)

Each number is tagged:

- **[V]** I saw it this session in a search result summary of the cited paper (abstract or secondary citation). I could not open full texts: direct page fetches were blocked by the session's network (pubmed, springer, scilit and others did not resolve), so tables inside papers were not checked.
- **[M]** From my prior knowledge of the literature, not re-checked this session. Mostly the graphics and simulation papers in section 4 (the web-search budget ran out before I could search them) and a few classic anatomy facts.
- **[E]** My own engineering estimate or derivation from [V]/[M] numbers. Treat these as calibrated starting points, not measurements.

Overall caveat: published stiffness of the same tissue varies over orders of magnitude depending on method (suction, indentation, torsion, tensile, elastography), strain range, loading rate, depth and whether the tissue is in vivo or excised. For a touch simulation, the relevant numbers are **in vivo, small-to-moderate strain, low-rate (0.1 to 10 per second)**. I chose values with that in mind.

---

## 1. Mechanical properties

### 1.1 Skin (epidermis and dermis), in vivo

| Quantity | Value | Method / source | Tag |
|---|---|---|---|
| Young's modulus, suction | 25 to 260 kPa | in vivo suction, summarised in Kalra et al. 2016 review | [V] |
| Young's modulus, forearm, suction (Hendriks) | about 56 kPa | tabulated in the Rayleigh-wave OCE paper (arXiv 2201.12258) | [V] |
| Young's modulus, forearm, dynamic indentation (Boyer) | 5 to 13 kPa | same table | [V] |
| Indentation, volar forearm (Pailler-Mattei, Bec, Zahouani 2008, Med Eng Phys 30:599) | 4.5 to 8 kPa (whole skin, model includes the softer underlying layer); reduced modulus E* = 9.5 ± 2 kPa (2005 study, same group) | in vivo indentation; the apparent modulus rises with depth | [V] |
| Torsion (Agache et al. 1980, Arch Dermatol Res 269:221) | about 0.42 MPa in young subjects, 0.85 MPa in older; 138 people aged 3 to 89; elasticity and stretchability fall after age 30 while the viscous part rises | in vivo torsion, very small strain, dermis-dominated | [V] |
| Ogden one-term fit, in vivo (Flynn, Taberner, Nielsen 2011) | μ = 14 kPa, α = 32.9 (upper arm); μ = 25 kPa, α = 33.2 (volar forearm) | 3D force-sensitive micro-robot with FE inverse fit | [V] (attributed to the companion "force-displacement response" paper) |
| Excised back skin, uniaxial tensile (Ní Annaidh et al. 2012, JMBBM 5:139) | initial slope 1.18 ± 0.88 MPa; linear-region modulus 83.3 ± 34.9 MPa; UTS 21.6 ± 8.4 MPa; failure strain 54 ± 17 %. Strongly dependent on direction relative to Langer lines. Donors averaged 89 ± 6 years. | ex vivo tensile at 0.012 per second | [V] |
| Review range across all methods | 5 kPa to 140 MPa; 0.1 to 20 MPa often quoted | Kalra et al. review | [V] |
| Layered inverse analysis (Weickenmeier et al. 2015, J Biomech) | Suction response is dominated by the softer upper layers: stiff reticular dermis under softer papillary dermis, epidermis and hypodermis | in vivo suction with ex vivo tensile | [V] |
| Device comparison (2023, PMC10350442) | Suction, dynamic shear and indentation "perceive the stiffness of skin differently" on the same subjects | in vivo | [V] |

**What this means for the simulation [E]:**

- Skin is a **strain-stiffening membrane**. At small strain, crimped collagen is slack and elastin carries the load, so the small-strain in vivo modulus is roughly 30 to 150 kPa. As the collagen straightens (the "toe region", roughly 10 to 30 % strain in vivo) the tangent stiffness rises by two to three orders of magnitude, up to the tens-of-MPa linear region seen in tensile tests.
- An Ogden exponent of about 33 captures this. With that exponent the tangent stiffness at 20 % stretch is about 1.2^32 ≈ 340 times the initial value. In practice skin feels soft for the first 10 to 20 % and then "locks".
- Use **E0 ≈ 60 to 100 kPa** (μ0 ≈ 20 to 35 kPa) as the in-plane small-strain modulus of young adult skin. This agrees with Flynn's Ogden μ and Hendriks' suction value. Do not use the 4.5 to 8 kPa indentation values for the skin sheet: those mix in the hypodermis and are the right order for the bulk below it.
- **Anisotropy:** stiffness is higher along Langer lines, which follow the preferred collagen direction (Ní Annaidh: P < 0.0001 to 0.046; histology confirmed the collagen alignment). A ratio of about 1.3 to 2 between the stiff and soft directions is a reasonable starting value [E]. I did not find the Langer-line directions for the vulva and perineum. On the buttock they run roughly obliquely and horizontally [M]; treat the direction as a per-region field.
- **Pre-tension:** in vivo skin is under natural tension. Excised skin retracts noticeably [M], with a pre-strain of roughly 5 to 20 % depending on site and age [E]. Pre-tension is what makes young skin look taut and spring back quickly. Model it by giving skin rest lengths shorter than the geometric lengths.
- **Apparent in-plane Poisson ratio** of skin under uniaxial load can be high, because the fibre network reorients and contracts sideways [M]. In-plane ν between 0.3 and 0.5 is fine for a membrane solver.
- **Thickness (epidermis plus dermis)** [E, from general dermal ultrasound knowledge, not region-verified]: buttock about 1.8 to 2.5 mm; mons about 1.5 to 2 mm; inner thigh about 1.0 to 1.4 mm; labia majora about 1.2 to 1.8 mm; perineum about 1.0 to 1.5 mm. Labia minora are a double skin fold with a connective-tissue core of roughly 2 to 5 mm total, varying widely between women. Before menopause the epidermis can be up to 40 % thicker than after (HFUS review, PMC13578586) [V].
- **Density:** skin about 1,100 kg/m³ [M].

### 1.2 Vulvar skin specifically

- **Elsner, Wilhelm and Maibach**, "Mechanical properties of human forearm and vulvar skin" (I believe Br J Dermatol 1990, 122:607–614 [M]): suction device, 22 healthy women (12 premenopausal, 10 postmenopausal) [V]. Findings [V]:
  - Biological elasticity Ur/Uf (Cutometer R7) is **lower in vulvar skin than forearm skin**, and it falls with load in vulvar skin only.
  - **Viscous deformation plays a lesser role** in vulvar skin.
  - Ur/Uf is **lower after menopause** at both sites.
  - Uv/Ue (the viscoelastic ratio) did not change with age at either site.
- **Simulation reading [E]:** vulvar (labia majora) skin should be slightly more extensible, recover less completely and creep less than thigh skin, and lose recovery after menopause.
- **High-frequency ultrasound** (female genital rejuvenation, PMC13578586) [V]:
  - Young labia majora: thick dermis over homogeneous subcutaneous tissue.
  - With age: lower dermal reflectivity and **subcutaneous atrophy** of the labia majora.
  - Mons: fat lobules with thin septa and a clear Camper–Scarpa plane when young, which becomes looser with age.
- **Labia majora:** mostly fat and skin, and they follow the fat signal on MRI (Abdominal Radiology 2025 vulvar MRI review) [V]. A thin smooth-muscle layer analogous to the dartos runs in the labia majora [M].
- **Labia minora:** no subcutis or adipose tissue at all (University of Basel histology) [V]. The stroma is dense connective tissue rich in vessels and nerves, with elastic fibres and erectile-type vascular tissue (secondary sources) [V, weak]. Mechanically they are **thin vascular shells with no fat**. They are anchored anteriorly to the prepuce and frenulum of the clitoris and posteriorly to the fourchette [M].
- **Dimensions:**
  - Lloyd et al. 2005, BJOG 112:643 (50 premenopausal women) [V for the study] [M for the numbers]: labia majora length roughly 7 to 12 cm; labia minora length 2 to 10 cm and width 0.7 to 5 cm; perineum 1.5 to 5.5 cm.
  - Kreklau et al. 2018, BJOG (657 women aged 15 to 84) has age-related dimensions [V that it exists].
  - Seleem et al. 2023, Aesthetic Surg J 43:1002 [V]: each labium majus is about **30 mL** in the lower-BMI group and **40 mL** in the higher-BMI group (+33 %), modelled as a half-ellipsoid. Monal height is about 3× the maximum labial height, and monal width is about 1.4 to 1.5× the sum of the labial widths.

### 1.3 Subcutaneous adipose tissue (SAT)

| Quantity | Value | Source | Tag |
|---|---|---|---|
| Human SAT, tensile to 30 % strain (Alkhouli et al. 2013, Am J Physiol Endo 305) | initial modulus **1.6 ± 0.8 kPa**, final modulus **11.7 ± 6.4 kPa** (omental 2.9 and 32 kPa). Stress relaxation follows **two exponentials**. Energy dissipation density 0.1 ± 0.1 kPa (SAT). Deionised water cut force by 31 % at 30 % strain (cells contribute). | ex vivo, 44 surgical subjects | [V] |
| Comley and Fleck 2010–2012 (porcine SAT) | about **1 kPa** tangent modulus at 10 % strain, quasi-static. One-term Ogden fits with **μ = E/3 and α ≈ 20**. In compression the response is **rate-insensitive up to about 10 per second**, then strongly rate-dependent. | ex vivo | [V] (secondary) |
| Samani et al. 2007 (breast fat, 169 samples) | 3.25 ± 0.91 kPa (2003 study: 1.9 kPa), indentation, small strain | ex vivo | [V] (secondary table) |
| MRE, thigh, in vivo (PMC4580449) | SAT shear modulus **3.04 ± 0.12 kPa**, the lowest of all tissues measured | in vivo, tens of Hz | [V] |
| MRE, buttock under compression, 10 women (J Mech Behav Biomed Mater 2023) | Fat shear modulus rises **exponentially with compressive strain**. Fit as reported: G_fat ≈ 748.5 × strain^−1.18 Pa, G_muscle ≈ 956.4 × strain^−0.36 Pa (strain convention unclear in the summary; fat stiffens far more steeply with compression than muscle). Baseline fat about 0.75 kPa at 50 Hz, lower than muscle. | in vivo, 50 Hz | [V] (check exponent convention) |
| Geerligs et al. 2008, Biorheology (linear viscoelastic SAT) | shear modulus about **7.5 kPa at 10 rad/s, 37 °C**. The summary I saw called it porcine. | ex vivo rheometer | [V] |
| Sommer et al. 2013, Acta Biomater 9:9036 (human abdominal SAT) | nonlinear, **anisotropic**, viscoelastic. Biaxial and triaxial shear; fitted with a GOH fibre model. | ex vivo | [V] |
| Density | 900 to 920 kg/m³ | | [M] |

**Simulation reading [E]:**

- **Quasi-static (touch, drag) small-strain shear modulus μ0 ≈ 0.4 to 1.1 kPa** (E ≈ 1.2 to 3.3 kPa). Dynamic shear at tens of Hz is about 1 to 3 kPa, which matters for jiggle frequency.
- **Strain stiffening:** about 7× between 0 and 30 % strain (Alkhouli). Ogden α ≈ 20.
- **Rate:** skin-contact speeds stay mostly below 10 per second, so use quasi-static values plus viscous damping. Only slaps and impacts need a rate-stiffening term.
- **Between-person scatter is large.** Alkhouli's SD is 50 % of the mean. A seeded per-person log-normal factor with σ ≈ 0.3 to 0.4 is realistic.
- Women's gluteofemoral SAT has more **perpendicular fibrous septa** (Querleux et al. 2002, MRI [M]), which produces dimpling under compression and stiffer tension normal to the skin. Model these as tension-only skin-to-fascia links.

### 1.4 Skeletal muscle at rest

| Quantity | Value | Source | Tag |
|---|---|---|---|
| MRE thigh, at rest | gracilis 6.15, sartorius 5.15, semitendinosus 5.32, rectus femoris and vastus intermedius 3.9 to 4.2 kPa (shear) | PMC4580449 | [V] |
| SWE deltoid, resting | 19.7 ± 3.7 kPa (18–30 y) vs 26.7 ± 5.3 kPa (55+) anterior; lateral 22.0 vs 30.2 kPa | 2025 SWE study | [V] |
| SWE masseter | 10.7 ± 1.8 kPa (women 9.5) | PMC8430510 | [V] |
| Natural frequency of soft-tissue compartments | about 10 Hz relaxed to 50 Hz contracted; 7 to 40 Hz triceps surae; wobbling masses 3 to 55 Hz after heel strike (Schmitt and Günther 2011). Muscle activity mainly **increases damping**. | Wakeling and Nigg 2001 (J Appl Physiol 90:412); narrative reviews | [V] |
| Density | about 1,060 kg/m³ | | [M] |

**Simulation reading [E]:**

- Relaxed gluteus and adductor shear modulus is about 4 to 8 kPa (MRE scale; SWE reads higher). Contraction raises it several-fold.
- The muscle core is **3 to 10× stiffer than fat** and, compared with the fat layer, can be kinematic, or very stiff with compliant attachment.
- Clenching the buttocks or adducting should stiffen the core and add damping (Wakeling).

### 1.5 Vaginal wall, introitus, perineal body

| Quantity | Value | Source | Tag |
|---|---|---|---|
| Transrectal SWE, mid anterior and posterior wall | **12.9 / 13.3 kPa premenopausal vs 14.6 / 14.9 kPa postmenopausal** (Young's modulus). Stiffness rises from the upper to the lower anterior segments. | PMC13620308 | [V] |
| Vaginal tactile imaging | E ≈ 7 kPa apical anterior, 13 kPa apical posterior; normal apical side wall about 6 kPa, falling to about 3 kPa in prolapse | PMC3306492 | [V] |
| In vivo general | "tens to hundreds of kPa". SWE may read a composite of neighbouring tissue. | Nature Sci Rep 2025 | [V] |
| Ex vivo tensile | about 11.5 MPa premenopausal vs 14.35 MPa postmenopausal (review) | ASME Appl Mech Rev 68:060801 | [V] |
| Parity (ewes) | tangent modulus 34.3 → 16.9 MPa, strength 4.4 → 2.8 MPa | PMC4141764 table | [V] |
| Perineal body, quasistatic elastography, 20 nulliparous women | **28.9 ± 4.7 kPa** (compression modulus vs a 36.7 kPa reference pad) | Chen et al. 2015, PMC4459937 | [V] |
| Perineal body, SWE, 45 nulliparous vs postpartum | Nulliparous women have smaller diameters and a **higher** Young's modulus; postpartum women larger diameters and a lower modulus | Zhou et al. 2023, PMC10410282 | [V] |

**Simulation reading [E]:**

- Vaginal wall in vivo E ≈ 6 to 15 kPa, μ ≈ 2 to 5 kPa, with about 10 to 15 % higher stiffness after menopause.
- Parity lowers both vaginal and perineal stiffness.
- The **perineal body is a firm anchor** (E ≈ 30 kPa, μ ≈ 10 kPa), roughly 10 to 30× stiffer than fat. Skin over it slides little.

### 1.6 Poisson ratio, incompressibility

- Fat is mostly lipid and water, and their bulk moduli are in the GPa range [M]. With μ ≈ 1 kPa this gives ν ≈ 0.4999+: **instantaneously incompressible**. Over seconds to minutes fluid can redistribute (poroelasticity; see the poromechanical skin model, arXiv 2412.07374 [V for existence]), so sustained pressure leaves marks that recover slowly.
- Linear tetrahedra with ν → 0.5 **volume-lock** (become artificially stiff) [M].
- **Recommendation [E]:**
  - Use ν_eff ≈ 0.45 to 0.48 in the per-tet solve.
  - Add **one volume constraint per fat compartment** (each labium majus, the mons, each buttock, each inner thigh band) with very low compliance, so the total volume is kept almost exactly. Displaced fat then bulges elsewhere, which is the hallmark of real flesh.
  - Optionally let the compartment's target volume drift by −1 to −3 % under sustained pressure, with τ ≈ 30 to 120 s, and recover with a similar τ. That reproduces pressure marks.

### 1.7 Viscoelasticity, time constants, damping

Measured or reported:

- **Skin:**
  - Cutometer protocols apply suction for about 2 to 3 s and release for 2 to 3 s [M].
  - The immediate elastic part Ue appears within about 0.1 s.
  - The viscoelastic creep Uv builds over about 1 to 3 s.
  - Uv/Ue rises with age (Cua, Wilhelm, Maibach 1990, Arch Dermatol Res 282:283) [V], although the vulva showed no age change in Uv/Ue (Elsner) [V].
- **Fat:**
  - Two-exponential stress relaxation (Alkhouli) [V].
  - Sommer found strong relaxation [V, qualitative].
- **Soft-tissue compartments:**
  - Relaxed natural frequency about 10 to 15 Hz, about 50 Hz when contracted.
  - Damping is the main adaptive variable (Wakeling and Nigg 2001; Martínez et al. 2019, Physiol Rep, PMC6339545) [V].
  - I did not obtain the numeric damping coefficients.

Derived [E]:

- **Shear-layer natural frequency.** A fat layer of thickness h bonded to a rigid core with a free surface has a fundamental shear mode f1 = c_s / (4 h), with c_s = sqrt(μ/ρ).
  - With μ_dyn = 1 to 3 kPa and ρ = 900 kg/m³, c_s = 1.05 to 1.83 m/s.
  - h = 15 mm → 17 to 30 Hz
  - h = 30 mm → 9 to 15 Hz (matches the measured relaxed 10 to 15 Hz)
  - h = 50 mm → 5 to 9 Hz
  - **More fat gives a lower frequency, bigger amplitude and longer visible wobble**, without any change in the material constants. Whole-mass modes of a large buttock or thigh are lower still, about 3 to 8 Hz.
- **Damping ratio.** For viscoelastic tissue the modal damping ratio is ζ ≈ tan δ / 2. Soft tissues have tan δ ≈ 0.2 to 0.5 at 1 to 50 Hz [M, approximate], so **ζ ≈ 0.1 to 0.25**.
  - Lean region, f = 12 Hz, ζ = 0.25: decay rate ζω ≈ 19 per second. It settles (to 5 %) in about 0.16 s, with 1 to 2 visible swings.
  - Fat region, f = 5 Hz, ζ = 0.15: ζω ≈ 4.7 per second. It settles in about 0.65 s, with about 3 visible swings.
  - Contracted muscle under the fat raises the damping.
- **Creep and recovery time constants for touch** [E]:
  - Skin Maxwell branch τ ≈ 0.5 to 2 s, with a branch stiffness of about 0.3 to 0.5 of the equilibrium branch (the Uv/Ue ratio).
  - Fat: two branches, τ1 ≈ 0.5 to 2 s and τ2 ≈ 10 to 60 s.
  - Older skin: add a slow, partly irreversible "set" branch, τ ≈ 30 to 120 s, so a pinch line lingers.

### 1.8 Age, menopause and laxity

- Agache 1980 [V]: the torsion modulus roughly doubles from young to old (0.42 → 0.85 MPa); elasticity and extensibility decline after 30; the viscous component rises.
- Cua et al. 1990 [V]: Uv/Ue increases and Ur/Uf decreases with age, and varies by region and load. A secondary source says women show greater elastic recovery than men.
- Menopause (Brincat group) [V, partly secondary]:
  - Skin collagen falls about **2.1 % per postmenopausal year over 15 years**.
  - **Up to 30 % of dermal collagen is lost in the first 5 years.**
  - Skin thickness falls about **1–2 % per year** (1.1 % per year quoted).
  - Collagen tracks estrogen deficiency more closely than chronological age.
  - Estrogen therapy may partly restore collagen, though the evidence is mixed.
- Cutometer markers [V for direction, M/E for magnitudes]:
  - **R7 = Ur/Uf** (biological elasticity) is the parameter most strongly linked to age (MDPI Cosmetics 2024, 60 women aged 18–70).
  - R0 (= Uf, total distension) and F4 correlated negatively with age in that study.
  - R2 = Ua/Uf (gross elasticity) also declines.
  - Typical magnitudes [M, approximate]: young forearm R2 ≈ 0.85 to 0.95 and R7 ≈ 0.6 to 0.8; over 60, R2 ≈ 0.6 to 0.75 and R7 ≈ 0.35 to 0.5.
  - Also R5 = Ur/Ue (net elasticity) and R6 = Uv/Ue.
- Vulva after menopause [V]: lower Ur/Uf (Elsner); labia majora subcutaneous atrophy (HFUS); vaginal wall about 13 % stiffer (SWE).
- Muscle [V]: resting SWE stiffness about 35 % higher at 55+ (deltoid).

**Simulation reading [E].** Laxity in older skin is not "lower stiffness". It is:

1. less pre-tension or outright slack, so folds and sagging appear
2. thinner dermis
3. less elastin recoil, so recovery is slower and less complete (lower R7)
4. more viscous creep
5. a higher small-strain modulus but a longer, more gradual toe region

The thin elastic young skin snaps back fast with taut pre-tension; older skin settles slowly and keeps a trace of the deformation.

---

## 2. Sliding layers and anchoring anatomy

**Layer stack, outside to in [M, with V where noted]:**

- skin
- fatty superficial layer (Camper's layer on the abdomen; the fatty layer of the superficial perineal fascia)
- membranous layer: **Scarpa's fascia** on the abdomen, which continues as **Colles' fascia** in the perineum
- the deep perineal structures (perineal membrane, muscles) and, on the thigh, the fascia lata

Colles' fascia and its continuity [V]:

- Colles' fascia is the membranous deep layer of the superficial perineal fascia.
- Laterally it attaches to the **ischiopubic rami**.
- Posteriorly it fuses with the **perineal membrane** (inferior side / posterior border).
- Anteriorly it is continuous with Scarpa's fascia.
- In women, Scarpa's fascia continues **into the labia majora** and then into Colles' fascia.
- The fatty and membranous layers of the abdominal wall extend without interruption into the urogenital triangle.

Scarpa's fascia also fuses with the fascia lata just below the inguinal ligament (Holden's line) [M]. This is why fat and fluid in the superficial perineal space spread toward the abdomen but not down the thigh.

**Consequences for sliding [E]:**

- **Mons and labia majora:** the skin and the fatty layer move freely over the membranous layer. The labial fat pad sits in a sleeve of the membranous layer, so it behaves like a **bag of near-incompressible fat**: press one side and it bulges elsewhere, but its total volume is fixed. Tangential range under a finger is about 10 to 25 mm.
- **Inner thigh (proximal medial):** among the loosest skin on the body. Tangential range 15 to 30 mm. Skin-marker studies of soft-tissue artefact show **thigh skin moving 30 to 40 mm relative to bone** (more than 30 mm in the Peters et al. systematic review; up to 31 mm SD of thigh-marker trajectories; Leardini 2005 as cited) [V]. The largest movement is on the proximal thigh [V].
- **Buttock:** mobile over the gluteal fascia centrally (10 to 25 mm). **Gluteal fold**: dense retinacula cutis tie the skin to deep fascia, so the range there is 2 to 5 mm and a crease forms.
- **Anchored lines** (low slide, 0 to 5 mm), all lines where skin is tethered to deep structures:
  - genitocrural (inguinal) fold
  - interlabial sulcus (between majora and minora)
  - perineal body midline
  - the anococcygeal region
  - Holden's line
  - the gluteal fold
- **Labia minora:** free shells attached along a root line. They do not slide over fat (there is none). They hinge, bend and stretch.
- **Fascial sliding magnitudes measured elsewhere** [V]: superficial fascia 0.72 mm vs muscle 5.7 mm horizontal displacement in a semimembranosus ultrasound study. Thoracolumbar fascia shear about 5 to 9 mm. Superficial fascia thickness 0.6 to 1 mm. So most of the large tangential skin motion happens in the **loose areolar plane and the fatty layer**, not between deep fasciae.

**Modelling the slide [E].** Give each skin node:

- a sliding anchor on the fat surface
- a soft tangential spring (areolar shear modulus G_s ≈ 0.2 to 1 kPa over a 2 to 5 mm thick plane, so stiffness per area k_t/A = G_s/t_s ≈ 0.05 to 0.5 N/cm³)
- a **tension-only limit** at the regional slide range above, which stiffens sharply as the septa and retinacula pull taut

This is the "sliding thick skin" idea of Pai et al. 2018 [V for the concept: tangential coupling stiffness to the inner body was measured over the body with a hand-held probe] and of Li et al. 2013, "Thin skin elastodynamics" [M].

---

## 3. Body fat distribution and SAT thickness

Data found [V]:

- **Gluteal (injection literature):**
  - Women, dorsogluteal fat depth: 57 % over 35 mm and 90 % over 25 mm, vs men 21 % and 44 %. Mean depth 32.0 ± 10.5 mm dorsogluteal vs 19.0 ± 12.8 mm ventrogluteal (BMJ 2006 retrospective CT).
  - Ultrasound, 60 patients: dorsogluteal **20.85 ± 1.20 mm normal weight vs 32.34 ± 2.17 mm obese**.
  - Women have significantly thicker gluteal SAT than men at both sites (n = 145 ultrasound study).
  - Expected failure of ventrogluteal IM injection with a 3.75 cm needle is 71 % in women with BMI over 30.
- **Suprapubic / Pfannenstiel:**
  - Median subcutaneous thickness **20 mm (IQR 15–25)** at mean BMI 30.4 ± 5.1 (J Clin Med 2026).
  - Strong correlation of suprapubic SAT with BMI (PubMed 30662152).
- **Mons pubis:** a pilot study treated a mons fat layer of **15 mm or more** (adipometer, midline) as "significant accumulation" (ICS 2023 abstract 458).
- **Labia majora:** about 30 mL each (lower BMI) vs 40 mL (higher BMI) (Seleem 2023).
- **Thigh:**
  - Strong BMI correlation with all thigh SAT layers in women (Polish ultrasound, PMC6750335).
  - Women have thicker thigh and abdominal SAT than men (6,270-image cohort, J Transl Med 2025).
  - Anterior thigh R² = 0.389 on BMI (2022 regression, 125 women).
- **General:** across 9 sites, ultrasound SAT averaged 3.8 mm in normal-weight vs 13.2 mm in obese young women [V]. Ultrasound and MRI SAT agree less well in women [V].

I found **no direct medial-thigh SAT in mm, and no study relating mons thickness by ultrasound to body-fat percentage.**

**Recommended thickness model (women, BF% by DXA-equivalent, clamp 12–55 %)** [E, calibrated to the data above]:

| Site (point of maximum depth) | h(BF) in mm | at BF 22 % | 28 % | 35 % | 42 % | Calibration |
|---|---|---|---|---|---|---|
| Buttock, upper-outer convexity (dorsogluteal) | 8 + 0.90·(BF−15) | 14 | 20 | 26 | 32 | 20.9 mm normal / 32.3 mm obese |
| Lower buttock above gluteal fold | 9 + 1.00·(BF−15) | 16 | 22 | 29 | 36 | gynoid depot, slightly thicker [E] |
| Proximal medial (inner) thigh | 5 + 0.75·(BF−15) | 10 | 15 | 20 | 25 | skinfold norms [E] |
| Mons pubis (over symphysis) | 6 + 0.65·(BF−15) | 10.5 | 14.5 | 19 | 23.5 | 15 mm "significant"; suprapubic median 20 mm at BMI 30 |
| Labia majora, central fat-pad thickness (each side) | 12 + 0.35·(BF−15) | 14.5 | 16.5 | 19 | 21.5 | +33 % volume between BMI groups |
| Perineal body region (skin + fat) | 4 + 0.10·(BF−15) | 4.7 | 5.3 | 6 | 6.7 | anchored, little fat [E] |
| Labia minora | no fat (shell thickness 2 to 5 mm, not BF-dependent) | | | | | histology |

Individualise with seeded per-person factors [E]:

- a **gynoid index** g ~ N(1, 0.15) multiplying the buttock and thigh slopes
- a **mons factor** ~ N(1, 0.2)
- a **labial factor** ~ N(1, 0.2)
- left/right asymmetry ±5 %

**Body fat changes geometry and mass, not the per-volume material** [E, consistent with the data]. Per-volume fat stiffness does not fall with obesity; if anything, SAT becomes more fibrotic and stiffer in obesity [M]. Fatter regions feel softer and jigglier because:

- structural compliance scales with layer thickness (indentation stiffness of a layer over bone rises steeply as thickness falls; Hayes et al. 1972 correction [M])
- moving mass scales with thickness
- natural frequency scales as 1/h

Suggested modifier: μ_fat × (1 + 0.01·max(0, BF − 35)) for fibrosis [E].

**Skin area and weight history [E]:** skin area follows fat volume only slowly. After large weight loss, excess skin persists (post-bariatric laxity [M]). Track a per-region "skin rest-area" that grows quickly with fat gain (days to weeks) and shrinks slowly after loss: τ ≈ 6 to 24 months when young, longer when old, with a floor. Pre-tension then becomes slack after weight loss. This links the soft-tissue look to the life simulation's weight history.

---

## 4. Real-time simulation methods (phone, about 60 fps)

### 4.1 Options compared [M]

| Method | Strengths | Weaknesses for this use |
|---|---|---|
| Mass–spring | trivial | stiffness depends on the mesh, poor volume behaviour, hard to map to kPa |
| PBD (Müller et al. 2006/2007, "Position Based Dynamics") | very robust | stiffness depends on iteration count and time step: avoid for a calibrated simulation |
| **XPBD** (Macklin, Müller, Chentanez 2016, MIG, "XPBD: Position-Based Simulation of Compliant Constrained Dynamics") | compliance in **physical units**; stiffness independent of iteration count at convergence; any constraint type (tets, membranes, bending, volume, contact, friction, attachments, limits); unconditionally stable; simple serial Gauss–Seidel on CPU | underconverges with too few iterations (fix with substeps); Gauss–Seidel ordering bias; parallel needs graph colouring |
| XPBD "small steps" (Macklin et al. 2019, SCA, "Small Steps in Physics Simulation") | **many substeps × 1 iteration** beats few steps × many iterations for accuracy, stiffness and low artificial damping | more per-step overhead (prediction, velocity update) |
| Neo-Hookean XPBD (Macklin and Müller 2021, MIG, "A Constraint-based Formulation of Stable Neo-Hookean Materials") | two constraints per tet with compliance directly from Lamé parameters; inversion-robust | still linear tets, so volume locking as ν → 0.5 |
| Projective Dynamics (Bouaziz et al. 2014, SIGGRAPH) | prefactored global solve plus local projections; fast convergence for stiff materials; Chebyshev acceleration (Wang 2015) | global matrix must be refactored when constraints change (contacts, grabs, per-person stiffness); strain stiffening needs a quasi-Newton extension (Liu, Bouaziz, Kavan 2017); sparse Cholesky in JS is fiddly |
| Implicit Newton FEM, stable Neo-Hookean (Smith, de Goes, Kim 2018) | most accurate | too slow on a phone in JS at the needed resolution: use **offline** to calibrate XPBD settings |
| Shape matching (Müller et al. 2005, "Meshless deformations based on shape matching") | extremely cheap jiggle | not tied to kPa; at most a level-of-detail for distant regions |
| Embedded / skinned layered models (McAdams et al. 2011; Kim and Pollard 2011; Komaritzan and Botsch 2018 "Projective Skinning" and 2019 "Fast Projective Skinning"; Abu Rumman and Fratarcangeli 2015 "Position-based skinning") | coarse volumetric layer between skeleton and skin, render mesh embedded; Fast Projective Skinning runs a skin shell plus one tet layer at real-time rates on GPU | reference designs to copy |
| Data-driven layered flesh (Kim et al. 2017, SIGGRAPH, "Data-driven physics for human soft tissue animation"; Pons-Moll et al. 2015 "Dyna"; Romero et al. 2020, Eurographics, nonlinear skin mechanics for avatars) | volumetric body model inner layer with an FEM tet soft-tissue layer; layer segmentation and elasticity **learned from 4D scans** [V] | validation of the layered approach; parameters not public in my sources |

**Recommendation:** XPBD with small steps, Macklin–Müller neo-Hookean tet constraints for fat, a membrane plus bending for skin, shells for the labia minora, compartment volume constraints, sliding skin attachments, and contact constraints. Use an offline implicit FEM run, or simply the analytic checks in 4.9, to verify the chosen compliances.

### 4.2 XPBD essentials [M]

Per substep of length h = Δt_frame / n_sub:

```
for each particle: v += h * f_ext / m;  x_prev = x;  x += h * v
reset all λ = 0
for each constraint j (1 iteration in "small steps"):
    α̃ = α_j / h²                      // α_j = compliance (inverse stiffness)
    γ  = α_j * β_j / h                  // β_j = damping coefficient; α·β = τ_d (s)
    Δλ = (−C_j(x) − α̃ λ_j − γ ∇C_j·(x − x_prev)) / ((1 + γ) Σ_i w_i |∇_i C_j|² + α̃)
    λ_j += Δλ;  x_i += w_i ∇_i C_j Δλ   // w_i = 1/m_i
for each particle: v = (x − x_prev) / h
(optional velocity pass for friction and restitution, as in Müller et al. 2020)
```

- Compliance α has units of (constraint unit)² / energy. For a distance constraint in metres that is m/N; for a dimensionless tet constraint it is J⁻¹.
- α = 0 means a hard constraint.
- Damping: because α·β = c/k = τ_d, set **γ = τ_d / h** with **τ_d = 2ζ/ω** (stiffness-proportional, Rayleigh-like damping at target damping ratio ζ for angular frequency ω).

### 4.3 Mapping kPa to compliance

Work in metres, kilograms and seconds.

**(a) Fat and other volumetric tissue: neo-Hookean tet constraints (Macklin and Müller 2021) [M].**

- μ = E / (2(1+ν)), λ = E ν / ((1+ν)(1−2ν)), so λ/μ = 2ν/(1−2ν).
- Deviatoric: C_D = sqrt(tr(FᵀF)), α_D = 1 / (μ V_e).
- Hydrostatic: C_H = det(F) − (1 + μ/λ), α_H = 1 / (λ V_e).
- Solve the two together (a coupled 2×2 solve) or alternate them each substep.

Worked example [E]: fat, μ = 800 Pa, ν_eff = 0.47 (λ = 15.7 μ = 12.5 kPa), tet edge 10 mm.

- V_e = a³/(6√2) = 1.18e-7 m³
- α_D = 1/(800 × 1.18e-7) ≈ **1.06e4 J⁻¹**
- α_H ≈ **6.8e2 J⁻¹**
- With 10 substeps at 60 fps (h = 1.67 ms), α̃_D = 3.8e9. Compare Σ w|∇C|² ≈ 4 nodes × (1/m ≈ 1/(900 × 1.2e-7) ≈ 9e3) × (1/a² = 1e4) ≈ 3.7e8.
- Compliance dominates by about 10×, so the soft fat converges in one iteration per substep and the result depends on α, not on iteration count. This is what makes small-step XPBD physically calibrated for soft tissue.

**(b) Skin as a membrane of edge springs on a roughly equilateral triangle mesh [E, standard lattice result].**

- A triangular lattice of central springs (stiffness k) is an isotropic 2D sheet with E_2D = 2k/√3 and ν = 1/3. So **k_edge = (√3/2) · E · h_skin**, independent of edge length. That makes it convenient on a non-uniform mesh.
- Example: E0 = 80 kPa, h = 1.5 mm → E·h = 120 N/m → k ≈ 104 N/m → **α_edge ≈ 9.6e-3 m/N**.
- Better (handles anisotropy and the Poisson ratio): per-triangle StVK or neo-Hookean membrane constraints with α = 1/(μ·h·A_tri), and fibre-direction terms for Langer lines (anisotropy ratio 1.3 to 2).

**(c) Strain stiffening and the collagen lock (skin and fat) [E].** Either:

- Use a strain-dependent compliance: α(ε) = α0 · exp(−ε/ε_s), with ε_s ≈ 0.03 for skin (≈ 1/α_Ogden) and ε_s ≈ 0.06 for fat (≈ 1/20). Clamp at α_min. Or:
- Add a second, **tension-only limit constraint** C = max(0, L − (1+ε_lock)·L0) with near-zero compliance. For skin, α_lock ≈ 1/((√3/2)·E_lin·h) with E_lin ≈ 10 to 80 MPa → about 1e-5 to 1e-4 m/N. Use ε_lock ≈ 0.25 to 0.35 for young skin and 0.35 to 0.5 for old or lax skin.

The second option is cheaper and very stable, and matches skin's toe-then-lock curve. This is also how continuum strain limiting is done (Thomaszewski et al. 2009 [M]; Provot 1995 for cloth [M]).

**(d) Bending of the labia minora and other thin shells [E].**

- Flexural rigidity D = E h³ / (12(1−ν²)).
- Example: E = 50 kPa, h = 3 mm → D ≈ 1.5e-4 N·m.
- Gravity check: a 20 mm free flap under its own weight (q = ρ g h ≈ 31 N/m²) deflects about q L⁴ / (8D) ≈ 4 mm at the tip. The flap holds its shape but droops slightly, which is anatomically plausible.
- Use dihedral or isometric bending constraints (Müller 2007; Bergou et al. 2006 [M]) with compliance from D. Engorgement thickens the fold and raises turgor: raise h and E with local vascular state.

**(e) Core attachment (fat to muscle and bone) [E].**

- A node attached to a muscle surface of shear modulus μ_m over a patch of radius r behaves like a punch on a half-space: K ≈ 8 r μ_m. With r = 5 mm and μ_m = 5 kPa, K ≈ 200 N/m, so α_attach ≈ 5e-3 m/N.
- Over bone (pubic symphysis, ischial tuberosity, coccyx, sacrum) use α = 0.
- Contracted muscle: divide α by 3 to 10.

**(f) Sliding skin coupling [E].**

- Tangential: k_t = G_s · A_node / t_s. With G_s = 300 Pa, a 5 mm node spacing (A = 25 mm²) and t_s = 3 mm, k_t ≈ 2.5 N/m, so α_t ≈ 0.4 m/N.
- Normal: the skin node stays on the fat surface (α = 0, or a small compliance for the papillary layer).
- Range: a tension-only limit at d_max per region (section 2).

### 4.4 Viscoelasticity and plastic set in XPBD [E]

- **Fast damping:** the XPBD γ term per constraint, with τ_d = 2ζ/ω, ζ 0.1 to 0.25. Avoid global velocity damping, which also damps rigid motion and looks "underwater".
- **Creep and recovery (standard linear solid):** pair each elastic constraint C with a Maxwell branch C − q. The branch has compliance α_1 = α_∞ / r_v, where r_v is about Uv/Ue: 0.3 to 0.5 for skin, 0.5 to 1 for fat. Each substep, relax the internal offset q toward the current C: q += (C − q)·(1 − e^(−h/τ)).
  - Skin: τ ≈ 0.5 to 2 s.
  - Fat: a second branch with τ ≈ 10 to 60 s.
- **Age laxity:** add a third branch with τ ≈ 30 to 120 s whose recovery is only partial (a residual fraction of 1 − R7_target). Pinch marks and stretch then linger in older skin and vanish quickly in young skin.
- **Rate stiffening for impacts:** fat is rate-insensitive below about 10 per second (Comley and Fleck). Above that, scale μ by 1 + k·log10(ε̇/10) with k ≈ 0.5 to 1 [E, to tune].

### 4.5 Recommended architecture (two layers plus shells) [E, built on M designs]

1. **Core (kinematic):** pelvis and femora (pubic symphysis, ischiopubic rami, ischial tuberosities, coccyx and sacrum, greater trochanters) as rigid surfaces moved by posture and breathing. Gluteal and adductor muscle as a stiff layer or as compliant attachments (4.3e), stiffened by "tone".
2. **Fat layer:** 1 to 3 tets thick between the core surface and the skin. Edges of 4 to 6 mm in the vulva, mons and perineum, 10 to 20 mm on the buttocks and thighs. Neo-Hookean XPBD with strain-stiffening limits. **One compartment volume constraint per fat pad** (labium majus L and R, mons, buttock L and R, medial-thigh band L and R). **Septa:** tension-only skin-to-fascia links, denser over the gluteal and femoral regions in women (dimpling) and as anchor lines (section 2).
3. **Skin layer:** either the outer faces of the fat tets (cheapest; sliding then comes only from fat shear) or **separate skin nodes** bound to the fat surface with a sliding attachment (4.3f). The second option lets the skin glide 1 to 3 cm over the labial and inner-thigh fat while staying stuck at folds. Membrane with anisotropy, pre-tension (rest lengths × (1 − ε_pre)), strain lock and bending.
4. **Thin shells:** labia minora and prepuce as cloth-like shells (single sheet with thickness h, or two skin sheets joined by short distance constraints), with the root line attached to the vestibular and labial skin. No fat. Bending from 4.3d.
5. **Render mesh:** high resolution (15 to 40 thousand vertices), **embedded** in the physics mesh by barycentric coordinates in tets (or skin triangle plus normal offset). Recompute normals each frame. Drive wrinkle intensity from per-triangle compressive strain of the skin membrane (anisotropic along Langer lines) rather than simulating buckling geometrically.

### 4.6 Contact, self-collision, friction, the finger [E, with M references]

- **Finger:** a kinematic capsule (fingertip radius about 8 to 9 mm) or two for a pinch. Unilateral non-penetration constraints with α = 0 and position-based friction (Macklin et al. 2014, "Unified Particle Physics for Real-Time Applications"; Müller et al. 2020).
  - Static friction holds a contact patch while |tangential correction| < μ_s × normal correction. This gives the real "skin is dragged, then slips" behaviour.
  - Use a "grab" constraint (compliant attachment to the finger) for deliberate pulling.
- **Friction coefficients [M, approximate]:** dry skin on skin about 0.4 to 0.8; rises with moisture; mucosa with natural lubrication about 0.02 to 0.1. Make it state-dependent (moisture, lubricant).
- **Labia-to-labia and labia-to-thigh contact:**
  - Particles with radius h/2 on the minora shells and inner majora surface.
  - Broad phase: a small **spatial hash** limited to the vulval region (Teschner et al. 2003 [M]; the "Ten Minute Physics" JS tutorials on hashing and cloth self-collision [M]), cell size 2r. Or a **fixed candidate pair list** built at load from rest-pose proximity and refreshed every few frames, because the topology is known and deformation is local.
  - One unilateral constraint per close pair, with friction.
- **Thigh-to-thigh and thigh-to-labium contact:** approximate the opposite thigh by 2 or 3 capsules along the femur; test the skin nodes of the medial thigh and labia majora against them.
- **Stability:** contacts at α = 0 are fine with substeps. Add contact damping (γ) to avoid chatter.

### 4.7 Counts, substeps and the phone budget [E]

- **Particle budget (CPU, single thread, typed arrays):**
  - Physics: 800 to 1,500 dynamic nodes, 2,500 to 5,000 tets, 2,000 to 4,000 skin triangles (3,000 to 6,000 edges), plus 2 × 150 to 300 shell nodes for the minora.
  - Rendering: 15 to 40 thousand embedded render vertices.
- **Substeps:** 8 to 12 per 60 Hz frame, 1 iteration each (h ≈ 1.4 to 2 ms). Use 15 to 20 during hard pinches or slaps.
- **Cost estimate:** one neo-Hookean tet projection pair is about 0.1 to 0.2 µs in tight JS. So 3,000 tets × 10 substeps ≈ 3 to 6 ms; skin edges 6,000 × 10 × about 0.04 µs ≈ 2.4 ms; contacts about 1 ms. That is roughly 6 to 9 ms of a 16.7 ms frame. **Benchmark on an iPhone** in the real page before fixing the counts.
- **Keep quality, save time smartly** (fits the project's performance rule):
  - **Sleep:** when nothing is touched and kinetic energy falls below ε, stop stepping entirely. A settled body costs nothing.
  - **Islanding:** step only regions whose energy or contact is above threshold, with frozen neighbours as boundary. Results are identical to within tolerance.
  - Reuse all arrays; no per-frame allocation.
  - Precompute per-person rest data once and cache it while the file is open.
- **Threads:** a Web Worker created from a Blob URL works in a single-file page. Transfer position buffers each frame by ping-ponging two Float32Arrays. **SharedArrayBuffer needs cross-origin isolation (COOP/COEP headers)**, which a hosted artifact likely does not have, so do not rely on it.
- **GPU:**
  - WebGL2 has no compute shaders. Jacobi XPBD in fragment shaders with render-to-float-texture is possible but complex and converges slowly. Averaged Jacobi with over-relaxation of about 1.5 as in Macklin 2014; graph-coloured Gauss–Seidel as in Fratarcangeli et al. 2016 "Vivace".
  - WebGPU compute is available in recent Safari (I believe from Safari 26 / iOS 26 [M, verify]), and could give about 10× the budget. Keep the CPU path as the baseline and use WebGPU as an optional enhancement.
- **Memory:** a few hundred kB of typed arrays per person. Allocate on opening the file and free on closing, consistent with the project's memory rules.

### 4.8 Gravity, posture and pre-stress [E]

- The designed shape is already the shape **under gravity**. At load, run a few fixed-point iterations (3 to 5): simulate to equilibrium, then shift each rest position by (design − equilibrium). Cache the corrected rest state per person and posture.
- Then posture changes look right automatically. In supine and lithotomy positions the buttocks flatten and spread, the labia majora fall laterally and the mons spreads. Standing reverses this.
- Apply skin pre-tension after the gravity correction. Re-solve once.

### 4.9 Sanity checks to calibrate against [E]

1. **Indentation depth under a fingertip.** A flat punch on a half-space gives K ≈ 8aμ. With a = 7.5 mm and μ = 1 kPa that is about 60 N/m, plus a pre-tensioned membrane adding about 2πT/ln(R/a) ≈ 30 N/m. So a 1 N press gives roughly 8 to 12 mm on the buttock or inner thigh, before stiffening shortens it. Over the pubic bone or perineal body (thin layer, a/h ≥ 1) expect 2 to 5 mm.
2. **Tangential slide under a 1 to 2 N pull:** 10 to 25 mm on the labia majora, mons and inner thigh; under 5 mm at anchored folds.
3. **Settling after release:** lean or young regions show 1 to 2 swings, settling in about 0.2 s. Thick fat shows 2 to 4 swings at 3 to 9 Hz, settling in about 0.5 to 1 s. Contracted muscle damps faster.
4. **Volume drift:** each fat compartment within 1 % during a hard press.
5. **Virtual Cutometer:**
   - Apply a 2 mm disc "suction" force for 2 s on, then 2 s off, to a skin patch.
   - Measure Ue, Uf and Ur, then R2 and R7.
   - Tune pre-tension and the Maxwell branches until R7 lands on the age target in section 6.
   - Vulvar skin R7 should come out slightly below thigh skin R7.

---

## 5. Recommended parameter table (starting values, young healthy adult woman, BF ≈ 28 %)

μ0 = small-strain shear modulus (quasi-static touch); ν_eff = solver Poisson ratio; ζ = target modal damping ratio; τ = Maxwell creep times. Compliances use h_sub = 1/600 s, i.e. 10 substeps at 60 fps. Tags: [V] = measured range in section 1, [E] = the chosen value.

| Tissue | ρ (kg/m³) | μ0 | Stiffening / limit | ν_eff | Viscous | ζ | Compliance suggestion |
|---|---|---|---|---|---|---|---|
| **Skin, buttock / thigh / mons** (membrane, h 1.0 to 2.5 mm) | 1100 | E0 = 80 kPa (μ0 ≈ 27 kPa) [V range 25 to 260 kPa; Ogden μ 14 to 25 kPa] | Ogden α ≈ 30. Lock at ε 0.25 to 0.35 with E_lin 10 to 80 MPa [V tensile]. Anisotropy 1.5×. Pre-strain 0.08 to 0.12 [E]. | in-plane 0.4 | Maxwell r_v 0.35, τ 1 s | 0.15 | Edges α = 1/(0.866·E0·h) ≈ 9.6e-3 m/N at h = 1.5 mm. Lock α ≈ 5e-5 m/N. Bending: small, about E0·h³/12 |
| **Skin, labia majora / perineum** | 1100 | E0 ≈ 70 kPa [E] | Lock ε 0.3 to 0.4 (more extensible, less recovery: Elsner) | 0.4 | r_v 0.3, τ 1 s; R7 about 0.05 below thigh skin | 0.15 | as above with h = 1.2 to 1.8 mm |
| **Labia minora** (fat-free shell, h 2 to 5 mm) | 1050 | E ≈ 30 to 80 kPa [E] | Lock ε 0.4 to 0.6. Thickness and turgor rise with vasocongestion. | 0.45 | r_v 0.3, τ 0.5 s | 0.2 | Membrane α = 1/(μ h A); bending from D = E h³/(12(1−ν²)) ≈ 1e-4 to 3e-4 N·m |
| **Areolar sliding plane** (skin to fat) | – | G_s 0.2 to 1 kPa over 2 to 5 mm [E] | Tension-only limit at d_max: inner thigh 15 to 30 mm, labia majora and mons 10 to 25, buttock 10 to 25, folds and perineal body 0 to 5 [V for thigh STA 30 to 40 mm] | – | – | 0.3 | Tangential α_t = t_s/(G_s A) ≈ 0.4 m/N per 25 mm² node |
| **SAT, general** (buttock, thigh, mons) | 910 | **0.8 kPa** [V range 0.33 to 1.1 quasi-static; 0.75 to 3 dynamic] | ×7 by 30 % strain [V Alkhouli]; Ogden α ≈ 20 [V Comley–Fleck]. Rate-stiffening above 10 per second. | 0.47 plus compartment volume (α ≈ 0) | Two branches: τ1 ≈ 1 s (r_v 0.6), τ2 ≈ 20 s (r_v 0.4); two-exponential [V] | 0.15 (thick) to 0.2 | α_D = 1/(μ V_e), α_H = 1/(λ V_e). For a 10 mm tet: 1.1e4 and 6.8e2 J⁻¹ |
| **Labia majora fat pad** | 910 | 0.6 to 0.8 kPa [E] | as SAT; enclosed by the membranous layer (compartment volume) | 0.47 + volume | as SAT | 0.15 | as SAT, smaller tets (5 mm: α_D ≈ 8.5e4 J⁻¹) |
| **Mons fat** | 910 | 0.9 to 1.2 kPa [E, more septa] | as SAT | 0.47 + volume | as SAT | 0.18 | as SAT; base on the symphysis α = 0 |
| **Gluteofemoral septa / retinacula** | – | – | Tension-only links, slack 2 to 6 mm, stiff once taut. Dense at the gluteal fold. | – | – | 0.3 | α ≈ 1e-3 m/N once taut [E] |
| **Muscle, relaxed** (gluteus, adductors) | 1060 | 4 to 8 kPa [V MRE 3.9 to 6.2] | ×3 to 10 when contracted [E from Wakeling frequencies] | 0.48 | r_v 0.3, τ 0.3 s | 0.25 relaxed, 0.4 contracted | Attachment α ≈ 1/(8 r μ_m) ≈ 5e-3 m/N (r = 5 mm). Or a stiff tet layer. |
| **Vaginal wall / introitus** (if modelled) | 1060 | E 6 to 15 kPa → μ 2 to 5 kPa [V] | Ex vivo collagen lock in MPa [V]; lock ε about 0.3 to 0.5 [E] | 0.47 | r_v 0.4, τ 1 s | 0.2 | α_D = 1/(μ V_e) |
| **Perineal body** | 1060 | E ≈ 29 kPa → μ ≈ 10 kPa [V] | stiff anchor | 0.47 | – | 0.25 | α_D ≈ 1/(1e4·V_e), or treat as near-rigid |
| **Bone** | – | rigid | – | – | – | – | α = 0 (kinematic) |

---

## 6. Scaling with body fat, age and history (pseudo-code) [E unless tagged]

```js
// inputs: BF (%), age (y), menopauseAge (seeded per person, about N(51, 3.5) clamped 42..58 [M]),
// parity, weight history, per-person seeds s.* (stable per CID, e.g. from seeded(n))
const tm = Math.max(0, age - menopauseAge);              // years since menopause
const pre = Math.max(0, age - 25);

// --- geometry (mm), section 3 ---
hButtock = (8 + 0.90*(BF-15)*s.gynoid) * s.asymLR;
hThigh   = (5 + 0.75*(BF-15)*s.gynoid);
hMons    = (6 + 0.65*(BF-15)) * s.mons;
hLabMaj  = (12 + 0.35*(BF-15)) * s.labial * (1 - 0.30*(1 - Math.exp(-tm/8))); // postmenopausal atrophy (HFUS [V] qualitative)
hPerin   =  4 + 0.10*(BF-15);

// --- fat material: does NOT soften with more fat ---
muFat = 800 * s.fatMu /*lognormal σ≈0.35*/ * (1 + 0.01*Math.max(0, BF-35)) /*fibrosis*/;

// --- skin ---
collagen = 1 - 0.30*(1 - Math.exp(-tm/5)) - 0.003*pre;   // ≈30 % in first 5 y, ≈2 %/y early [V]
hSkin    = hSkin0 * (1 - 0.011*Math.min(tm, 25)) * (1 - 0.002*pre); // −1.1 %/y after menopause [V]
E0skin   = 80e3 * s.skinE * Math.min(2, 1 + 0.02*Math.max(0, age-30)); // small-strain doubles with age (Agache) [V]
eLock    = 0.28 + 0.15*(1 - collagen) + 0.002*pre;       // longer, more gradual toe region when old
Elin     = 40e6 * collagen;                              // collagen-lock stiffness falls with collagen
elastin  = Math.exp(-pre/60) * (tm > 0 ? 0.85 : 1);
prestrain= 0.10 * elastin * slackFromWeightLoss;         // 0..0.12; can go slightly negative (folds) after weight loss
R7target = Math.max(0.35, 0.75 - 0.006*pre - (tm > 0 ? 0.08 : 0)); // biological elasticity
rv       = 0.30 + 0.004*pre;                             // Uv/Ue rises with age (Cua) [V]; vulva: no age change (Elsner) [V]
tauSet   = 30 + 1.5*pre;                                 // s, slow partly irreversible branch

// --- muscle and deep tissue ---
muMuscle = 5e3 * (1 + 0.006*Math.max(0, age-30)) * tone;   // +35 % at 55+ (SWE) [V]; tone 1 relaxed .. 3-10 clenched
Evag     = 13e3 * (tm > 0 ? 1.13 : 1) * (parity > 0 ? 0.8 : 1); // [V] SWE; parity softening [V animal / perineal SWE]
Eperineal= 29e3 * (parity > 0 ? 0.75 : 1);

// --- skin area memory (weight history) ---
// skinRestArea follows max(fat volume): up fast (τ ~ 2 weeks), down slowly (τ ~ 6–24 months, longer when old)
```

How this behaves:

- **More fat:** thicker layers and more mass. Lower jiggle frequency (f ∝ 1/h), larger and longer wobble, deeper finger indentation, more bulge elsewhere (volume conserved). Rounder labia majora and mons. More contact between thighs and labia.
- **Lean:** thin layers over bone, so firm presses meet bone quickly, wobble is small and fast, and skin over the pubic bone and perineum feels firm.
- **Young:** taut pre-tension, fast near-complete recovery (R7 ≈ 0.7), small viscous creep, high elastin recoil.
- **Older or postmenopausal:** thinner skin, less pre-tension (folds, sag), lower R7 and slower, incomplete recovery (marks linger), more viscous creep, flatter labia majora (fat atrophy), thinner minora, slightly stiffer vaginal wall and muscle.
- **Post-weight-loss:** excess skin area gives slack, folds and loose skin over a smaller fat volume.

---

## 7. Fit with the City 15 codebase (brief) [E]

- Gate the whole simulation and every control to `c.age >= 18`, consistent with the project rule.
- Per-person factors (`s.gynoid`, `s.mons`, `s.labial`, `s.fatMu`, `s.skinE`, `menopauseAge`, Langer-field jitter) should come from the deterministic `seeded()` generator keyed on the CID and cached on `lookOf(c)`, so a person's tissue behaves the same every time but differs between people.
- Drive BF %, weight history, parity, age, menopause state, muscle tone and vascular state from the existing physiology state, so the tissue changes with time.
- Keep internal units metric. Show measurements to the player in US customary units.
- Follow the memory rules:
  - allocate typed arrays when the person's file opens and free them on close
  - no per-frame allocation or canvases
  - cap any cache of per-person rest states (gravity-corrected per posture)
- Do not lower fidelity for speed. Use sleeping and islanding (4.7).

---

## 8. Gaps and what was not verified

- **Full texts were not reachable.** Direct page fetches failed DNS for pubmed.ncbi.nlm.nih.gov, link.springer.com and scilit.com in this session's network, so all [V] numbers come from search-result summaries of abstracts or secondary citations. Table-level details were not checked. Notably:
  - Elsner 1990 absolute Ue, Uf and Ur values
  - Cua 1990 regional values
  - Pai 2018 measured sliding stiffness maps
  - the exponent convention in the buttock MRE fit
  - Lloyd 2005 numeric ranges
- **The web-search budget ran out** before I could search the simulation literature. Every graphics reference in section 4 (XPBD equations, Macklin–Müller neo-Hookean constraints, Small Steps, Projective Dynamics, Vivace, Teschner hashing, Komaritzan–Botsch, the WebGPU-in-Safari status) is from my own knowledge [M]. The XPBD update and the neo-Hookean constraint compliances are standard and I am confident in them, but check them against the papers when implementing.
- **No direct mechanical data exists** for human labia majora or minora, or vulvar skin elastography in kPa. Vulvar values are inferred from vulvar suction data (relative behaviour), histology (no fat in the minora) and general skin and fat data.
- **No direct ultrasound data** for medial-thigh SAT in mm vs BF %, or mons thickness vs BF %. The thickness formulas are calibrated to gluteal, suprapubic and labial-volume data and should be adjusted by eye against reference imagery.
- **Damping coefficients:** only frequencies, and the fact that damping adapts, were confirmed. The ζ values are derived from typical soft-tissue loss tangents [M] and the shear-layer frequency estimate [E].
- **Cutometer magnitudes by decade** were not found. Only the directions are [V].

## 9. Sources

Skin mechanics:

- Kalra A. et al. Mechanical Behaviour of Skin: A Review (2016). https://www.researchgate.net/profile/Anubha-Kalra/publication/307522356_Mechanical_Behaviour_of_Skin_A_Review/links/5850b5b808aecb6bd8d21795/Mechanical-Behaviour-of-Skin-A-Review.pdf
- In vivo stiffness of epidermis, dermis, hypodermis by Rayleigh-wave OCE (table of forearm moduli). https://arxiv.org/pdf/2201.12258
- Weickenmeier J. et al. 2015, J Biomech (suction and tensile inverse analysis). https://web.stevens.edu/weickenmeierlab/papers/Weickenmeier_JBIOMECH15.pdf
- Poromechanical modelling of time-dependent response of in vivo skin. https://arxiv.org/pdf/2412.07374
- Quantitative comparison of devices for in vivo skin characterization (2023). https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10350442/
- Strain in skin domes under hypobaric pressure (suction vs tensile). https://arxiv.org/pdf/2010.13849
- Pailler-Mattei C., Bec S., Zahouani H. 2008, Med Eng Phys 30:599. https://www.sciencedirect.com/science/article/abs/pii/S135045330700135X
- Agache P. et al. 1980, Arch Dermatol Res 269:221. https://scilit.com/publications/80dafbed37d8cf2fd6a188300cdf74f4
- Ní Annaidh A. et al. 2012, JMBBM 5:139. https://arxiv.org/pdf/1302.3022
- Flynn C., Taberner A., Nielsen P. 2011, Ann Biomed Eng 39:1935. https://link.springer.com/article/10.1007/s10439-011-0292-7 ; https://www.researchgate.net/publication/49762261_Measurement_of_the_force-displacement_response_of_in_vivo_human_skin_under_a_rich_set_of_deformations
- Cua A.B., Wilhelm K.P., Maibach H.I. 1990, Arch Dermatol Res 282:283. https://pubmed.ncbi.nlm.nih.gov/2221979/
- Elsner P., Wilhelm D., Maibach H.I. Mechanical properties of human forearm and vulvar skin. https://scilit.com/publications/e624d913f735d50f3985fa1f681fe977
- Skin elasticity parameters and age (Cosmetics 2024). https://mdpi.com/2079-9284/11/6/205
- Facial elasticity study (Front Med 2022). https://www.frontiersin.org/journals/medicine/articles/10.3389/fmed.2022.870926/full
- Brincat M. et al. 1987 (collagen, skin thickness and bone after menopause). https://pubmed.ncbi.nlm.nih.gov/3120067/
- Menopause and skin review. https://pubmed.ncbi.nlm.nih.gov/21970508/ ; https://pmc.ncbi.nlm.nih.gov/articles/PMC6451761

Fat and muscle:

- Nine thigh muscles and SAT by MRE. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4580449/
- Strain-dependent shear properties of human adipose tissue in vivo (buttock MRE). https://aminer.org/pub/64af6c803fda6d7f063ecb87/strain-dependent-shear-properties-of-human-adipose-tissue-in-vivo ; https://imaging.neura.edu.au/research-spotlight-using-magnetic-resonance-elastography-mre-to-define-the-shear-properties-of-fat-under-load/
- Geerligs M. et al. 2008, Biorheology. https://journals.sagepub.com/doi/10.3233/BIR-2008-0517
- Comley K., Fleck N. (adipose). https://msp.org/jomms/2011/6-1/jomms-v6-n1-p10-s.pdf
- Comparison of hyperelastic models for brain and fat. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4614457/
- Sommer G. et al. 2013, Acta Biomater 9:9036. https://mediatum.ub.tum.de/1211983
- Alkhouli N. et al. 2013, Am J Physiol Endocrinol Metab 305. https://www.pubmed.gov/24105412/
- Samani A. et al. (breast fat), via table. https://pmc.ncbi.nlm.nih.gov/articles/PMC10106631/table/T2
- Masseter SWE reference values. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8430510/
- Ageing and muscle SWE. https://pubmed.ncbi.nlm.nih.gov/30762201/

Vaginal wall and perineal body:

- Vaginal SWE, pre vs postmenopausal. https://pmc.ncbi.nlm.nih.gov/articles/PMC13620308/
- Vaginal tactile imaging. https://pmc.ncbi.nlm.nih.gov/articles/PMC3306492/
- Vaginal biomechanics 2025. https://www.nature.com/articles/s41598-025-11094-8
- Female reproductive organs mechanics review (ASME). https://asmedigitalcollection.asme.org/appliedmechanicsreviews/article/68/6/060801/370054/Mechanical-Properties-of-Female-Reproductive
- Ovine and human vagina. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4141764/
- Perineal body quasistatic elastography (Chen 2015). https://ncbi.nlm.nih.gov/pmc/articles/PMC4459937
- Perineal body SWE (Zhou 2023). https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10410282/

Vulvar anatomy and dimensions:

- Seleem et al. 2023, ASJ 43:1002. https://academic.oup.com/asj/article/43/9/1002/7126337
- High-frequency ultrasound of female genital rejuvenation. https://pmc.ncbi.nlm.nih.gov/articles/PMC13578586/
- Vulvar MRI review 2025. https://link.springer.com/article/10.1007/s00261-025-05179-1
- Labia minora histology (Basel). https://tales.nmc.unibas.ch/en/histology-12/haut-und-anhangsorgane-anatomische-mikroskopie-49/labia-minora-307
- Lloyd J. et al. 2005. https://www.aisia.org/wp-content/uploads/2016/11/Lloyd_2005_absit.pdf
- Kreklau A. et al. 2018. https://pubmed.ncbi.nlm.nih.gov/29940085/
- Colles' fascia. https://en.wikipedia.org/wiki/Fascia_of_Colles
- Scarpa's fascia. https://en.wikipedia.org/wiki/Fascia_of_Scarpa
- WSU gross anatomy, perineum. https://learning.medicine.wsu.edu/gross-anatomy/textbook/39-perineum

Fat thickness:

- Mons pilot (ICS 2023). https://www.ics.org/2023/abstract/458
- Suprapubic SAT vs BMI. https://pubmed.ncbi.nlm.nih.gov/30662152/
- Pfannenstiel cohort. https://mdpi-res.com/d_attachment/jcm/jcm-15-05731/article_deploy/jcm-15-05731.pdf
- Gluteal injections in obesity (BMJ). https://www.doi.org/10.1136/bmj.38706.742731.47
- Ventrogluteal vs dorsogluteal by sex and BMI. https://ro.uow.edu.au/ihmri/1151
- Thigh SAT and BMI. https://pmc.ncbi.nlm.nih.gov/articles/PMC6750335
- SAT cohort 2025. https://link.springer.com/article/10.1186/s12967-025-06159-1

Sliding and soft-tissue motion:

- Soft-tissue artefact (cites Leardini 2005, 40 mm thigh). https://eprints.whiterose.ac.uk/id/eprint/103365/7/1-s2.0-S0021929016309071-main.pdf

Vibration and damping:

- Wakeling J., Nigg B. 2001, J Appl Physiol 90:412. https://journals.physiology.org/doi/full/10.1152/jappl.2001.90.2.412
- Soft tissue vibration dynamics after unexpected impact (2019). https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6339545/
- Running soft-tissue vibration and damping. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8370632/

Graphics:

- Kim M. et al. 2017, Data-driven physics for human soft tissue animation. https://is.mpg.de/uploads/publication_attachment/attachment/375/main_final.pdf
- Pai D.K. et al. 2018, The Human Touch. https://www.cs.ubc.ca/research/HumanTouch/HumanTouchSIGGRAPH2018.pdf

Simulation references from my own knowledge [M], not fetched this session:

- Macklin, Müller, Chentanez 2016, XPBD (MIG).
- Macklin et al. 2019, Small Steps in Physics Simulation (SCA).
- Müller et al. 2020, Detailed Rigid Body Simulation with XPBD (SCA).
- Macklin and Müller 2021, A Constraint-based Formulation of Stable Neo-Hookean Materials (MIG).
- Müller et al. 2007, Position Based Dynamics (JVCIR).
- Bender, Müller, Macklin 2017, A Survey on Position Based Dynamics (Eurographics tutorial).
- Bender, Koschier, Charrier, Weber 2014, Position-based simulation of continuous materials (C&G).
- Müller, Chentanez, Kim, Macklin 2014, Strain Based Dynamics (SCA).
- Müller et al. 2005, Meshless deformations based on shape matching.
- Bouaziz et al. 2014, Projective Dynamics.
- Liu, Bouaziz, Kavan 2017, Quasi-Newton methods for real-time hyperelastic simulation.
- Wang 2015, Chebyshev semi-iterative acceleration.
- Fratarcangeli, Tibaldo, Pellacini 2016, Vivace.
- Smith, de Goes, Kim 2018, Stable Neo-Hookean Flesh Simulation.
- McAdams et al. 2011, Efficient elasticity for character skinning with contact and collisions.
- Kim and Pollard 2011, Fast simulation of skeleton-driven deformable body characters.
- Li, Sueda, Neog, Pai 2013, Thin Skin Elastodynamics.
- Komaritzan and Botsch 2018, Projective Skinning; 2019, Fast Projective Skinning.
- Abu Rumman and Fratarcangeli 2015, Position-based skinning.
- Teschner et al. 2003, Optimized spatial hashing.
- Macklin et al. 2014, Unified Particle Physics.
- Pons-Moll et al. 2015, Dyna.
- Romero et al. 2020, Nonlinear skin mechanics for avatars.
- Irving, Schroeder, Fedkiw 2007, Volume conserving FEM.
- Thomaszewski et al. 2009, Continuum-based strain limiting.
- Querleux et al. 2002, cellulite septa MRI.
- Hayes et al. 1972, indentation of thin layers.
- Müller, "Ten Minute Physics" JavaScript tutorials (soft bodies, spatial hashing, cloth self-collision).
