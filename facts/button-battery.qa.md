# QA - What Happens If You Swallow A Button Battery? (button-battery)

Date: 2026-12-21 (local MAX QA pass, BodyQuest 3D, authored for the cloud queue)
Source: 1080x1920, 24 fps, 50.81 s, 13 shots, 13 lines, am_michael x1.38.
QA sheet: `facts/button-battery.qa-sheet.jpg` (102 frames, every 0.5 s from 0.25 s, MAX tier:
`QS='&res=2&aa=8&shadow=4096'`, `FPS=24`, no SOFTWARE_GL). Key frames re-rendered full-size
after the fixes.
RESULT: PASS

## Script and facts
- [PASS] One idea, 50.8 s: a swallowed button battery is not dangerous because it is sharp - the
  current drives electrolysis in wet tissue, turning water into hydroxide (caustic lye) at the
  negative pole; lye burns through tissue and damage keeps spreading; cells 20 mm and wider are
  the worst; severe burns in as little as 2 hours; 2024 case series (89 children: all had mucosal
  erosion, 34.8% severe complications); 2022 review (195 children: 155 tracheoesophageal fistulas,
  39 vocal cord paralyses); erosion into the aorta causes massive fatal bleeding; honey or
  sucralfate may coat the tissue while awaiting removal; kids often show no symptoms and the
  battery can be hiding in a toy "right now".
- [PASS] Stakes hook in the first 2 s: "A tiny coin-shaped battery can burn a hole in your food
  pipe in two hours." (documented 2-2.5 h onset, Litovitz 2010 / Volker 2017; no overclaim).
- [PASS] Payoff loop at the end: "Kids often show no symptoms. So could a tiny battery be hiding
  in your child's toy right now?" with NO SYMPTOMS? and HIDING IN YOUR CHILD'S TOY? pills keyed
  to the spoken words, warning triangle, hero face to camera.
- [PASS] Every claim dated and source-verified (8 dated records in `sources`; 10 rows in
  `facts/button-battery.claims.csv`):
  - Litovitz 2010, Pediatrics (PMID 20498173) - 56,535 NPDS cases; severe burns in 2-2.5 h; worse
    >=20 mm and <4 y; 20-mm lithium cells in most severe outcomes; 92%/56% not witnessed; 27%/54%
    misdiagnosed; delayed perforation, TEF, vessel fistulization, massive hemorrhage.
  - Jatana 2013, Int J Pediatr Otorhinolaryngol (PMID 23896385) - >=20 mm lodge in esophagus;
    asymptomatic/non-specific presentation; erodes into aorta -> massive hemorrhage and death.
  - Volker 2017, Int J Pediatr Otorhinolaryngol (PMID 28802391) - electrolysis in moist tissue,
    positive pole acidic, negative pole basic (hydroxide/lye), liquefactive necrosis; 2 h ->
    significant damage progressing to complete perforation.
  - Krom 2018, Eur J Pediatr (PMID 29717359) - 16 serious complications, death from
    esophageal-aortic fistula, TEF, stenosis, perforation/mediastinitis, VCP; 18.8% asymptomatic;
    all <=5 y.
  - Lerner 2020, J Pediatr Gastroenterol Nutr (PMID 32022776) - sucralfate or honey shortly after
    ingestion while awaiting emergent removal; acetic acid irrigation after removal.
  - Philteos 2022, JAMA Otolaryngol Head Neck Surg (PMID 35616924) - 195 children; mean age
    17.8 mo; 155 TEF; 39 VCP (16 unilateral + 23 bilateral); shorter exposure for VCP.
  - Xu 2024, BMC Pediatr (PMID 38851720) - 89 children 2013-2023; mean 25.8 mo; all 89 mucosal
    erosion; 31 (34.8%) severe complications.
  - Duan 2021, Eur J Pediatr (PMID 33048238) - 5 children with VCP after 20-mm lithium cells.
- [PASS] No medical advice given; "Not medical advice" + full source list in description (built by
  build_episode.py).

## Visual QA (MAX sheet, 102 frames)
- [PASS] S01 hook: hero behind island holds up a coin-shaped CR2032 cell between the remote with
  its battery bay open and the toy car; label COIN-SHAPED BATTERY fully on frame, warning triangle,
  BURNS A HOLE IN 2 HOURS + 2 HOURS pills clear of captions.
- [PASS] S02 live macro: remote with coin cell in the bay, toy car with its battery bay open and
  two loose CR2032 cells in front; pills BUTTON BATTERY and REMOTES & TOYS, labels COIN CELL,
  REMOTES, TOYS; all objects on frame.
- [PASS] S03 x-ray torso: battery lodged in the upper esophagus, cyan arcs + lye bubbles, SHARP?
  crossed out then ELECTRICITY pill, BATTERY label; exposure/bloom toned so ribs, heart, lungs and
  spine are readable.
- [PASS] S04 inside-esophagus macro: red wet tunnel, CR2032 printed cell against the wall, cyan
  lye bubbles at the negative pole; HYDROXIDE = LYE pill, NEGATIVE POLE label to the contact,
  CAUSTIC LYE pill.
- [PASS] S05 macro burn: contact burn patch grows on the wall, bubbles streaming, TISSUE BURN
  label, DAMAGE KEEPS SPREADING + SPREADING pills.
- [PASS] S06 20 mm macro: CR2032 print readable on the cell, animated measuring bracket labelled
  20 mm on the spoken word, THE WORST: LITHIUM CELLS pill.
- [PASS] S07 x-ray + clock dial sweeping to 2 HOURS, SEVERE BURNS / 2 HOURS pills, warning.
- [PASS] S08 2024 case card (89 CHILDREN, swallowed button batteries, esophageal impaction,
  BMC Pediatr 2024 PMID 38851720) over x-ray torso, count-up synced to "89".
- [PASS] S09 x-ray torso with airway cyan + aorta red; EVERY ONE HAD TISSUE DAMAGE -> ABOUT 1 IN 3
  HAD SEVERE COMPLICATIONS pills; checklist card 31 OF 89 (34.8%) with PERFORATION, FISTULA,
  VOCAL CORD PARALYSIS, BLEEDING each synced to the spoken word.
- [PASS] S10 2022 review: 195 CHILDREN pill, stat tiles count up to 155 FISTULAS (tracheoesophageal
  airway injuries) and 39 VOCAL CORD PARALYSES, JAMA Otolaryngol 2022 PMID 35616924 caption,
  airway highlighted cyan on the torso.
- [PASS] S11 aorta erosion: x-ray chest close-up, AORTA label to the vessel, ERODES INTO AORTA and
  MASSIVE, FATAL BLEEDING pills, red pulsing wash and bleed particles.
- [PASS] S12 kitchen: hero holds out a spoon of honey, honey jar + medicine cup on the island,
  HONEY and SUCRALFATE labels, HONEY OR SUCRALFATE, COATS THE TISSUE, WHILE AWAITING REMOVAL pills.
- [PASS] S13 end card: hero face to camera, two pills above the head (no face collision), warning
  triangle at right, remote with cells and toy car in the foreground, captions clear.
- [PASS] No black frames, no clipped labels, no caption collisions, camera moves in every shot.

## QA fixes applied this pass
- [PASS] X-ray torso read as a white blob at first (bloom 0.52-0.62, threshold 0.4, hot emissive
  tubes, 2.4 glow light): lights, emissives and burn rings toned down; XLOOK bloom 0.26 /
  threshold 0.72; bones, esophagus, trachea, aorta, heart, lungs and battery now readable in
  S03/S07/S08/S09/S10/S11.
- [PASS] Coin cell faces were blank: the cap mesh covered the printed top. Cap now carries the
  CR2032 / 3V LITHIUM / + / DO NOT SWALLOW texture (cell + x-ray prints readable).
- [PASS] S01 COIN-SHAPED BATTERY label was clipped at the left edge; moved to x=365, y=720.
- [PASS] S02 re-shot: remote, toy car and loose cells were cut off at the frame edges; objects
  grouped and camera pulled back so all are on frame; S02 lighting raised.
- [PASS] S04/S05 macro esophagus: cell too close and blown out; smaller cell placed on the wall,
  macro lights/bloom reduced, camera pulled back and reframed; removed the WET TISSUE pointer
  whose leader crossed the frame and the other label; 20 mm scale kept.
- [PASS] X-ray battery face read as a "T" (cross bar offset); re-centred as a "+".
- [PASS] S13 end card pills covered the hero's eyes; camera re-aimed (face centred ~y 560) and
  pills moved to y=130 / y=238 above the head.
- [PASS] capture.mjs check: CHECK OK, 13 shots / 13 lines; 42 cues; mix 50.81 s, voice yes,
  music tension.
