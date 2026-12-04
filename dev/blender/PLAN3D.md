# The 3D vulva viewer: plan and architecture (handover)

A separate test viewer for now (not wired into the game). The user's direction (Dec 4, 2026): a highly customisable, dynamic mesh
that is a base to improve on night after night; animations planned for touch-driven motion from the start; realistic skin shading and
textures (detail normal maps, reflections); more depth and realistic shaping of the vagina. Adults only (the exporter and the viewer's
women are 18 and over). Clinical tone in all text.

## Why a template and not a rebuild
The first generator rebuilt a new mesh for every woman (signed distances and meshing: seconds on a phone, and no smooth motion).
The template approach: one high-quality mesh built once, offline; every vertex bound to the anatomical parts it belongs to; a woman
is a set of parameters that move the parts; the vertices follow. Changes take a fraction of a second, and states blend on the GPU.

## Pieces
1. **Template (offline, `vulva3d_template.py`)**: the signed-distance builder (`vulva3d_geom.py`) at reference proportions with the
   vaginal canal open and at full depth, meshed, reduced (Blender), then for each vertex: its parts (up to three), for each part the
   coordinates on that part and the offset from its surface in the part's local frame, and blend weights from the parts' distances
   (smooth across the fillets where parts meet). Also the reference position (for textures fixed to the skin), and baked ambient
   occlusion. Exported as base64 text (the artifact host serves text only).
   Parts and their coordinates: body (x, y, height offset over the body surface; the outer labia, mons, perineum, cleft walls and
   floor, anus); inner labium left/right (t along, w across, offset in the sheet's frame: normal offset scaled by thickness);
   prepuce folds and frenulum (position along a centre line, offset); hood (t along, angle round, offset); glans (offset from its
   centre, scaled by its radius); canal (depth, angle round, relative radius to the wall: the cross-section is a function of depth
   and state, the end cap is the vault with the cervix).
2. **Deformer (browser, `vulva3d_viewer/deform.js`)**: builds each part's frame from a woman's parameters (the same formulas as the
   builder and the 2D system's `vulvaGenes`), moves each vertex to the weighted sum of its parts' positions, recomputes normals.
3. **Morph layers per woman**: the natural shape is the base; layers (deltas) for: aroused, parted, and the touch channels: inner
   labium pulled left, right; outer labia spread; hood drawn back; opening widened. three.js blends them on the GPU
   (morphTargetInfluences), so animation between any mix is smooth. A trait change rebuilds the layers.
4. **Vagina**: canal length from the woman (the simulation's 7 to 9.5 cm); at the introitus a sagittal slit between the labia, turning
   deeper in into the transverse H of the collapsed canal (anterior and posterior walls touching, lateral sulci); transverse rugae on
   both walls; the anterior column over the urethra; the vault with the cervix (portio and external os; nulliparous round os, a
   transverse slit after births). Arousal: the inner two thirds balloon (tenting) and lengthen 2 to 3 cm, the outer third swells
   (the orgasmic platform). Parting and the opening channel show the first few centimetres; an exam light follows the camera.
5. **Skin**: tileable detail maps generated offline (pores, fine wrinkles and follicles for skin; smoother, finely folded mucosa),
   sampled triplanar on the reference position so they stay fixed to the tissue; albedo and roughness micro-variation; wrapped
   diffuse per colour channel (red scatters furthest) as the subsurface stand-in, light through thin tissue (inner labia, hood);
   two specular lobes (skin oil, sharp; skin, broad) and a wet film (clear coat) from the wetness; baked ambient occlusion in the
   creases; studio reflections; shadows if they behave.
6. **Hair**: roots bound to the body part; strands follow the surface. **Fluids**: wetness per vertex and state; droplets and strands
   anchored to vertices so they move with the surface; later the simulation's wet field mapped onto the surface.
7. **Touch (next)**: one-finger drags on the model drive the touch channels (pull a labium aside, draw the hood back, open the
   introitus), with tissue easing back when released; later fingers and the sim's session hands.

## Order of work
Session 1: template + deformer + morph layers + canal + skin shading + trait sliders + random woman + states (natural, aroused,
parted) + publish. Then: touch input; fluids from the sim's wet field; hair as shaded ribbons; better hood and double hood; textures
from photographs if the user provides licensed scans; a GPU deformer if traits need to change while animating.
