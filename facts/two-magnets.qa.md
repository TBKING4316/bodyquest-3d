# QA - What Happens If You Swallow Two Magnets? (two-magnets)

Date: 2026-12-25 (local MAX QA pass, BodyQuest 3D, authored for the cloud queue)
Source: 1080x1920, 24 fps, 47.32 s, 13 shots, 13 lines, am_michael x1.38.
QA sheet: `facts/two-magnets.qa-sheet.jpg` (95 frames, every 0.5 s from 0.25 s, MAX tier:
`QS='&res=2&aa=8&shadow=4096'`, `FPS=24`, no SOFTWARE_GL). Key frames re-rendered full-size
after the final fixes (`review/f6`-`f8`, `review/f7` in project; checked S02 at 6.90/7.30 s,
S08 at 24.55 s, S09 at 29.60/30.20 s, S10 at 33.60/34.60/36.40 s and S13 at 44.20/45.90 s).
RESULT: PASS

## Script and facts
- [PASS] One idea, 47.3 s: two swallowed neodymium magnets are dangerous because they find each
  other across bowel walls and clamp the tissue between them; the squeeze cuts off blood flow so
  the pinched wall turns pale and dies (pressure necrosis), which can burn a hole (perforation)
  or leave a tunnel (entero-enteric fistula) between loops. One magnet in a 189-child cohort
  caused no severe outcomes; multiple magnets caused perforation in 44.3%. A 2025 review of 130
  children with fistulas found 95.5% needed surgery and one died. X-rays look for a gap between
  magnets and whether they move; no movement or symptoms often means surgery. Ends with the
  parent-facing question: single magnet, or two hiding in a child's toy right now?
- [PASS] Stakes hook in the first 4.3 s: "Two tiny magnets can lock together across your gut wall
  and pinch it until the tissue dies." (Alansari 2024; Altokhais 2021; Nezhentsev 2026).
- [PASS] Payoff loop at the end: "So is it a single magnet, or could two be hiding in your child's
  toy right now?" with A SINGLE MAGNET? and TWO HIDING IN YOUR CHILD'S TOY? pills keyed to the
  spoken words, warning triangle, hero face to camera.
- [PASS] Every claim dated and source-verified (8 dated records in `sources`; 12 rows in
  `facts/two-magnets.claims.csv`):
  - Alansari 2024, Sci Rep (PMID 38403623) - 189 children, 88 (46.6%) multiple magnets; single
    magnets had no severe outcomes/morbidity; multiple magnets: perforation 44.3%, severe
    intestinal necrosis 19.3%, peritonitis 13.6%, surgery 59.1% vs 1.0%.
  - Kelaidi 2025, J Clin Med (PMID 40943994) - systematic review, 69 studies, 130 children with
    entero-enteric fistula after multiple magnet ingestion; surgery 95.5%, endoscopy 5.5%; one
    death among postoperative complications.
  - Lai 2025, BMC Pediatr (PMID 41239316) - 146 children; radiologic nomogram featured magnets
    >25 mm, blurred magnet edges, a gap between magnets and lack of progression on serial films.
  - Han 2020, J Pediatr Surg (PMID 31937446) - 9 children; surgery (6/9) for no migration on
    serial radiographs, suspected obstruction/microperforation or failed endoscopy.
  - Seguier-Lipszyc 2022, J Paediatr Child Health (PMID 35841278) - rising multiple magnet
    ingestion; obstruction, ischaemia, necrosis, perforation, fistula, death; delayed diagnosis.
  - Altokhais 2021, Front Pediatr (PMID 34422734) - multiple high-power magnets are unique;
    longer ingestion time increases complications.
  - Chen 2025, J Laparoendosc Adv Surg Tech A (PMID 39761080) - 130 children, 89 open surgery,
    41 conservative; perforations mainly small intestine.
  - Nezhentsev 2026, J Pediatr Surg (PMID 42580657) - attraction across bowel loops causes
    pressure necrosis, fistulation and perforation; 64% of caregivers had high-power magnets at
    home, only 13% knew about attraction injury.
- [PASS] No medical advice given; "Not medical advice" + full source list in description (built by
  build_episode.py).

## Visual QA (MAX sheet, 95 frames + 13 full-size checks)
- [PASS] S01 hook: hero behind island lifts two shiny neodymium ball magnets beside the MAGNET
  TILES box and tile stack; label NEODYMIUM MAGNETS on frame, warning triangle, LOCK TOGETHER
  and TISSUE DIES pills clear of the toy box text and captions.
- [PASS] S02 live macro: MAGNET TILES toy box fully on frame (right edge inside frame, logo
  readable), stacked magnetic tiles and two loose chrome ball magnets that snap together on
  "magnetic"; pills NEODYMIUM MAGNETS, TOYS & MAGNET SETS; labels MAGNETIC TILES (x 285, y 770)
  and LOOSE MAGNETS (x 790, y 680) fit inside the 1080 frame with margins and do not overlap.
- [PASS] S03 x-ray torso: one gold magnet in the stomach vs two cyan magnets clamped across gut
  loops with field arcs; ONE MAGNET: OFTEN PASSES -> DANGER: TWO; labels STOMACH, TWO MAGNETS.
- [PASS] S04 gut macro: two wet bowel loops, one glowing ball magnet in each, still apart;
  SWALLOWED SEPARATELY -> DIFFERENT LOOPS -> SMALL INTESTINE pills; LOOP 1 / LOOP 2 labels.
- [PASS] S05 gut macro: loops drift together, walls clamp on "clamp"; FIND EACH OTHER and
  CLAMP THE TWO WALLS pills, MAGNETS label.
- [PASS] S06 squeeze: pinched wall patch, vessels fade, tissue goes pale then dark on "pale" and
  "dies"; CUTS OFF BLOOD FLOW -> TURNS PALE -> TISSUE DIES; PINCHED WALL label.
- [PASS] S07 pressure necrosis: darkening wall, black hole with burning rim on "hole", glowing
  tunnel between loops on "tunnel"; PRESSURE NECROSIS -> BURNS A HOLE -> FISTULA = TUNNEL;
  HOLE / TUNNEL labels; loops visible on both sides.
- [PASS] S08 2024 case card: count-up to 189 CHILDREN stabilises on the spoken "189"; number and
  CHILDREN on separate lines (no overlap during the count-up); 88 (46.6%) SWALLOWED MORE THAN ONE
  appears on "magnets"; Sci Rep 2024 PMID 38403623; x-ray torso behind card.
- [PASS] S09 single vs multiple: SINGLE MAGNET 0 SEVERE OUTCOMES card and MULTIPLE MAGNETS
  0.0% -> 44.3% PERFORATION card; INCLUDING necrosis 19.3% and IN 88 CHILDREN WITH MULTIPLE
  footnotes fit inside the right card; gold single magnet and clamped cyan pair visible.
- [PASS] S10 2025 review: top pill 2025 REVIEW · 130 CHILDREN clear of both cards; left card
  count-up to 130 CHILDREN WITH FISTULAS (J Clin Med 2025 PMID 40943994), right card OUTCOMES
  95.5% NEEDED SURGERY and INCLUDING 1 DEATH (on "died"), 130 CHILDREN · 69 STUDIES.
- [PASS] S11 X-rays: x-ray torso close-up, X-RAYS pill, BETWEEN MAGNETS label, GAP bracket +
  GAP pill, BMC Pediatr 2025 PMID 41239316 source pill; on "move" pulsing chevrons and DO THEY
  MOVE? pill; caption clear.
- [PASS] S12 no move / symptoms -> surgery: IF THEY DON'T MOVE -> OR SYMPTOMS START pills; card
  SURGERY RATE · SCI REP 2024 with MULTIPLE 59.1% vs SINGLE 1.0% bars, ALSO 89 OF 130 NEEDED OPEN
  SURGERY · CHEN 2025, PMID 38403623 · PMID 39761080.
- [PASS] S13 end card: hero face to camera behind island; MAGNET TILES box (logo fully visible)
  with tile stack and two loose ball magnets in foreground; A SINGLE MAGNET? and TWO HIDING IN
  YOUR CHILD'S TOY? pills above the head, warning triangle, captions clear, fade out at 47.3 s.
- [PASS] No black frames, no clipped labels, no caption collisions, camera moves in every shot.

## Fixed during QA
- S08 count-up: earlier pass showed the running number colliding with "CHILDREN"; number and
  title moved to separate vertical positions so 0..189 ticks cleanly then settles at 189.
- S02 labels: LOOSE MAGNETS pill was clipped by the right frame edge and the toy box ran off the
  right edge; pulled both labels inward (LOOSE MAGNETS 790/680, MAGNETIC TILES 285/770), raised
  their vertical separation, and re-centred the camera on the island so the full box logo is on
  frame.
- S13 end card: MAGNET TILES box label was cut by the right frame edge; moved the box left
  (x 0.235 -> 0.185) so the full logo sits inside frame.
- S10 / S09 card layout verified full-size: no card-text overflow, both-card views clear of the
  top pill and captions.
