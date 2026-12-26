# QA - What Happens If You Swallow A Water Bead? (water-beads)

Date: 2026-12-26 (local MAX QA pass, BodyQuest 3D, authored for the cloud queue)
Source: 1080x1920, 24 fps, 53.89 s, 13 shots, 13 lines, am_michael x1.50.
QA sheet: `facts/water-beads.qa-sheet.jpg` (108 frames, every 0.5 s, MAX tier:
`QS='&res=2&aa=8&shadow=4096'`, `FPS=24`, no SOFTWARE_GL). Key frames re-rendered full-size
after the fixes (project `review/f`, `review/g`, `review/h`, `review/k`; checked S05 at 17.50 s,
S06 at 19.40/20.90/21.35 s, S07 at 26.95 s, S09 at 32.60 s, S10 at 39.40 s, S11 at 41.63/42.74 s,
S12 at 48.90 s).
RESULT: PASS

## Script and facts
- [PASS] One idea, 53.9 s: a swallowed superabsorbent water bead is tiny and easy to miss, then
  soaks up fluid and swells - fastest just past the stomach (duodenal simulant pH 6.0: 33.2 mm in
  6 h vs 14.6 mm at gastric pH 2.0; Tirado 2026) - until it can plug a young child's small
  intestine. A 2026 review of 62 known-age children found 79% were 18 months or younger and 86%
  needed surgery (Makele 2026); a counterweight shows not every bead blocks (U.S. poison center:
  217 cases, 0 obstructions; Dong 2025). X-rays miss radiolucent beads, ultrasound/CT find them;
  missed beads keep swelling and can need a second operation (Schuh 2025); acrylamide monomer can
  be toxic to nerves (Haugen 2025); U.S. ED visits jumped 131% from 55 (2021) to 127 (2022)
  (Joynes 2024). Ends with the parent-facing question: would you recognize the warning signs?
- [PASS] Stakes hook in the first 3.7 s: "A water bead swallowed by a toddler can swell inside the
  gut and block it completely." X-ray torso, dry bead drops in, swells, slips into the duodenum
  and blocks the gut with red/yellow rings + warning triangle.
- [PASS] Payoff loop at the end: "So if your child swallowed a water bead, would you recognize the
  warning signs?" with SWALLOWED A WATER BEAD? and WOULD YOU RECOGNIZE THE WARNING SIGNS? pills
  keyed to the spoken words, warning triangle, hero face to camera, bowl of beads on the island.
- [PASS] Every claim dated and source-verified (9 dated PubMed records in `sources`; 14 rows in
  `facts/water-beads.claims.csv`):
  - Makele 2026, Pediatr Surg Int (PMID 43077095) - PRISMA review through Mar 2026, 58 reports,
    107 paediatric cases; 62 known-age: 57/62 (91.9%) >=1 procedure, 53/62 (85.5%) surgery,
    49/62 (79.0%) <=18 months; serious outcomes linked to multiple beads (OR 3.55), multiple GI
    sites (OR 5.19), duodenal involvement (OR 4.48), retained/missed beads (OR 299.67); imaging
    discordant in 34/36 (94.4%); US detection 27/32 (84.4%); authors flag selection bias.
  - Tirado & Hendrickson 2026, Clin Toxicol (PMID 41355788) - polyacrylamide beads in gastric
    simulant pH 2.0 vs duodenal simulant pH 6.0: largest 14.6 mm vs 33.2 mm at 6 h; mean
    0.96 vs 2.47 mm/h; milk/orange juice blunted expansion (18.6 / 20.4 mm).
  - Haugen 2025, Pediatrics (PMID 39870106) - >100-fold volume expansion; polymerized acrylamide
    monomer toxic at high levels; 13-month-old: obstruction at laparotomy, continued
    neurotoxicity, second surgery removed fragments from the large intestine.
  - Dong 2025, Am J Emerg Med (PMID 39689629) - regional poison center 2002-2023: 217 cases (84%
    under 6 y), 0 bowel obstructions, no major effects/deaths, 83.4% monitored at home.
  - Joynes 2024, Am J Emerg Med (PMID 39096713) - NEISS 2007-2022: est. 8,159 ED visits <20 y;
    cases +130.9% from 55 (2021) to 127 (2022); 10.1% of under-5s admitted.
  - Pasman 2024, J Pediatr Gastroenterol Nutr (PMID 39045753) - NEISS 2013-2023: 226 injuries,
    66% ingestion, 29% under 2 y, multiple beads 56%, 16 (7%) escalated care.
  - Bollettini 2025, J Paediatr Child Health (PMID 39644294) - radiolucent beads; US/CT crucial.
  - Schuh 2025, Children (PMID 40868493) - 3 children 8-36 mo; 2 small-bowel obstruction with
    laparotomy, both re-operated for expanding missed beads.
  - Lei 2026, BMC Pediatr (PMID 41526860) - 11 children, median age 1 y 4 m; obstruction 5/11;
    median 5 h to symptoms, 12 h to presentation.
- [PASS] No medical advice given; "Not medical advice" + full source list in description (built by
  build_episode.py).

## Visual QA (MAX sheet, 108 frames + full-size checks)
- [PASS] S01 hook: x-ray torso; dry gold bead drops quadratically down the oesophagus into the
  stomach, swells, slides into the duodenum and blocks the gut (red/yellow rings + gut glow,
  warning triangle); WATER BEAD label, SWALLOWED pill, BLOCKS THE GUT pill; captions clear.
- [PASS] S02 live macro: glass bowl of colourful hydrated beads + spill beads on the play island;
  SUPERABSORBENT POLYMER BALLS pill top, SOLD AS SENSORY TOYS pill above captions.
- [PASS] S03 x-ray torso: tiny dry gold bead drops into the stomach on "swallows"; DRY: SMALLER
  THAN A PEA pill, WATER BEAD label, EASY TO MISS pill; captions clear.
- [PASS] S04 x-ray torso close-up: bead soaks (pulsing ring) and swells inside the stomach;
  counter x1 ... x100 VOLUME then OVER x100 ITS VOLUME pill; STOMACH label; glow readable.
- [PASS] S05 lab bench: two beakers - STOMACH pH 2 (amber) and DUODENUM pH 6 (teal) - bead in the
  duodenal beaker ends far larger; dynamic 14.6 mm / 33.2 mm pills track the beads; pills 2026
  LAB TEST, 6 HOURS, source CLIN TOXICOL 2026 - PMID 41355788 sits clear of the captions.
- [PASS] S06 gut lumen macro: bead swells from 0.085 to 0.225 in a translucent bowel tube; lumen
  droplets flow then pile up behind the bead on "plug"; WIDER THAN A SMALL INTESTINE and PLUGS THE
  PASSAGE pills, 33 mm WIDE label, warning rings pulse; captions clear.
- [PASS] S07 2026 review: x-ray torso dim behind two cards; top pill 2026 REVIEW - 107 PEDIATRIC
  CASES; left 79% UNDER 18 MONTHS (49 OF 62 KNOWN-AGE, EXPLORATORY REVIEW), right counts up
  0 -> 86% NEEDED SURGERY (53 OF 62 KNOWN-AGE, ANY PROCEDURE: 92%); footer PEDIATR SURG INT 2026
  PMID 43077095; no overflow.
- [PASS] S08 balance: NOT EVERY BEAD BLOCKS pill; card U.S. POISON CENTER - 2002-2023 counts
  217 CASES TRACKED then 0 BOWEL BLOCKAGES (FOUND IN THESE CASES) on "none"; 83% MONITORED AT HOME
  - NO MAJOR EFFECTS OR DEATHS; AM J EMERG MED 2025 PMID 39689629; no overlap during count-up.
- [PASS] S09 imaging: camera pans from the left X-RAY panel (plain film, no bead) to the right
  ULTRASOUND panel (bright bead + shadow) on "Ultrasound"; pills X-RAYS MISS THEM, RADIOLUCENT,
  ULTRASOUND + CT; NOT SEEN ON X-RAY then FOUND pills; captions clear.
- [PASS] S10 second operation: x-ray torso close-up on small bowel cluster of 7 beads + gel bead
  swelling in the loop, blockage rings pulse; SOME NEED A SECOND OPERATION top pill, SMALL BOWEL
  label, MISSED BEADS KEEP SWELLING pill, CHILDREN 2025 PMID 40868493 footer.
- [PASS] S11 acrylamide: x-ray torso framing head + chest; glass head shell now readable around
  the brain; brain glows red on "toxic to nerves"; ACRYLAMIDE pill top, CAN BE TOXIC TO NERVES
  pill (y 1180), PEDIATRICS 2025 PMID 39870106 (y 1252), AFFECTS NERVES label -> brain; no
  collision with captions.
- [PASS] S12 U.S. emergency visits: 3D bar chart, 2021 bar (55, cyan) grows, 2022 bar (127, red)
  towers over it; +131% pill; value pills 55/127 and year pills 2021/2022 sit on the bar tops;
  source NEISS 2007-2022 - 8,159 ED VISITS - PMID 39096713 clear of captions.
- [PASS] S13 end card: hero behind the play island looking into the lens, bowl + spill beads in
  the foreground; SWALLOWED A WATER BEAD? and WOULD YOU RECOGNIZE THE WARNING SIGNS? pills above
  the head, warning triangle, captions clear, fade out at 53.9 s.
- [PASS] No black frames, no clipped labels, no caption collisions, camera moves in every shot.

## Fixed during QA
- S12 bar chart: bars were too tall/wide and off-centre with labels drifting near edges; widened
  the camera, re-centred both bars (x -0.46 / +0.48), added clamped value/year pill positions so
  55/127/2021/2022 stay on the bar tops.
- S08 count-up: counter could read 0 before "tracked"; count-up now starts on "U.S. poison center"
  so it reaches 217 with "cases" and 0 appears only on "none".
- S06 lumen: bead swell capped at 0.225 and 33 mm label anchor moved inward so the bead and label
  stay on frame during the plug.
- S11 acrylamide: bottom pill and source pill overlapped each other and the captions; moved to
  y 1180 / 1252, zoomed out slightly and raised glass shell opacity so the head outline is
  visible around the glowing brain.
- S01 / S03 torso exposure lowered (0.94 / 0.93) to tame stomach glow.
