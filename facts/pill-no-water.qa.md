# QA - What Happens If You Swallow A Pill Without Water? (pill-no-water)

Date: 2026-12-10 (local MAX QA pass, BodyQuest 3D, authored for the cloud queue)
Source: 1080x1920, 24 fps, 58.32 s, 1400 frames, 13 shots, 13 lines.
QA sheet: `facts/pill-no-water.qa-sheet.jpg` (29 frames, every 2 s, MAX tier:
`QS='&res=2&aa=8&shadow=4096'`, no SOFTWARE_GL).

## Script and facts
- [PASS] One idea, 58.3 s: a dry swallow lets the pill stall on the esophageal wall, where it
  dissolves against the mucosa and burns it - then the fix.
- [PASS] Stakes hook in the first 2 s: "Swallow a pill with almost no water, and it can burn your
  esophagus."
- [PASS] Payoff loop at the end: "So, how much water did you chase your last pill with?"
- [PASS] Every claim dated and source-verified (5 dated records in `sources`):
  - Sharma 2026, StatPearls "Pill-Induced Esophagitis" (PMID 31747225) - direct toxic injury from a
    pill that lodges or dissolves slowly; retrosternal pain, dysphagia, odynophagia within hours or
    days; ulceration, stricture and rarely perforation.
  - Kikendall 1999, J Clin Gastroenterol (PMID 10372925) - 979 cases, nearly 100 medications;
    hemorrhage, stricture, perforation and reported deaths; risk reduced by taking pills upright
    with plenty of fluid.
  - Hey 1982, Br Med J (PMID 6816343) - 121 volunteers, 726 swallowings; 22% had transit longer
    than 90 s; pills adhered and began to disintegrate in the lower esophagus; stand at least 90 s
    and take with at least 100 ml of water.
  - Channer 1985, Clin Pharmacol Ther (PMID 3965238) - 10 of 11 supine swallows had delayed
    transit; 9 of 9 standing swallows reached the stomach immediately.
  - Kadayifci 2004, Dis Esophagus (PMID 15230733) - 5 doxycycline cases, all mid-esophageal
    injury, all with little water or a recumbent position.
- [PASS] No gore: injury shown as a red caustic glow, a scar ring and a dark tear with an alarm
  badge. No blood, no open wounds. made_for_kids false; sources in the description; not
  personalised medical advice.

## Visual QA (contact sheet, every 2 s)
- [PASS] 1.0-3.0 s hook: face close-up, head tipped back, "NO WATER" pill above the hair,
  "DRY SWALLOW" label with the leader landing on the base of the neck (moved up from the chest).
- [PASS] 5.0-7.0 s x-ray torso: the pill travels the esophagus and stalls mid-tube; "ESOPHAGUS"
  and "STOMACH" labels land on the anatomy. **Defect found and fixed:** the first pass drew the
  spine as a stack of glowing boxes and the ribs as loose arcs, which read as scaffolding. Rebuilt:
  a single dim spine column, five flattened full rib rings, faint glass torso, brighter esophagus.
- [PASS] 9.0-21.0 s lumen macro: the pill sits on the lower wall inside the tube; "PRESSED ON THE
  WALL", "DISSOLVING", the 22% / 90 s card and the timer ring all read cleanly. **Defect found and
  fixed:** the first pass had the pill at 0.098 radius filling 78% of the frame (portrait FOV is
  only 17 deg wide) plus 0.024 particles that read as beige hexagons. Rebuilt at 0.052 radius,
  moved to the wall at z=-1.70, smaller particles; a warm stomach glow closes the far end so the
  lumen is never a dead black hole.
- [PASS] 23.0-25.0 s lying-down x-ray: torso tipped 24 deg, "LYING DOWN" and "NO GRAVITY HELP"
  labels clear of the edge (label box moved inward).
- [PASS] 27.0-29.0 s caustic: red burn under the pill, "CAUSTIC" / "PILL ESOPHAGITIS" labels with
  the leader on the burn, not on the caption.
- [PASS] 31.0-35.0 s live: the hero winces, chest pain glow, "WITHIN HOURS" / "BREASTBONE".
  **Defect found and fixed:** the first pose put both mitten hands up in front of the chest (read
  as "hands up"), so the shot is now a wince with arms lowered and the label on the sternum.
- [PASS] 37.0-45.0 s case cards: 979 cases / nearly 100 medications, then DOXYCYCLINE, 5 cases,
  mid-esophagus; cards legible, clear of the captions.
- [PASS] 47.0-49.0 s stricture and perforation: scar ring narrows the tube, then the tear with the
  warning badge. **Defect found and fixed:** the duplicate "MOST HEAL" tag sat on top of the
  "Most heal" caption; removed (the caption carries it).
- [PASS] 51.0-53.0 s the fix: upright hero, green check, drawn glass icon with "100 ML+" and the
  "FULL GLASS / 90 SECONDS" pill in the top safe area (clear of the eyes).
- [PASS] 55.0-57.0 s end card: face to camera, "YOUR LAST PILL?" above the caption.
- [PASS] No black frames, no white splats, no clipped pills, no label over a face; captions sit in
  the lower safe area and never cover the anatomy being named.

## Known limits
- The x-ray torso is a stylised glass torso with rib rings, not a clinical model; it reads as a
  body scan and stays consistent with the channel kit.
- The stricture shot is brief (~2 s) and the scar ring is at the far end of the tube; the caption
  carries the word while the ring forms.

RESULT: PASS
