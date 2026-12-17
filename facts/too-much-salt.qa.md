# QA - What Happens If You Eat Too Much Salt? (too-much-salt)

Date: 2026-12-17 (local MAX QA pass, BodyQuest 3D, authored for the cloud queue)
Source: 1080x1920, 24 fps, 59.67 s, 13 shots, 13 lines, am_michael x1.07.
QA sheet: `facts/too-much-salt.qa-sheet.jpg` (119 frames, every 0.5 s, MAX tier:
`QS='&res=2&aa=8&shadow=4096'`, no SOFTWARE_GL).

## Script and facts
- [PASS] One idea, 59.7 s: a salty meal pulls water into the blood, the kidneys dump the excess,
  thirst kicks in, and habitual high salt keeps blood pressure high - then the dated evidence.
- [PASS] Stakes hook in the first 2 s: "Eat a salty meal, and your blood pulls in water."
- [PASS] Payoff loop at the end: "So check the label, ease off the salt, and ask: how much did you
  eat today?"
- [PASS] Every claim dated and source-verified (8 dated records in `sources`):
  - Sacks 2001, N Engl J Med (PMID 11136953) - DASH-Sodium, 412 adults; high-to-low sodium on the
    control diet lowered systolic pressure by about 6.7 mm Hg (2.1 + 4.6).
  - He 2013, BMJ Cochrane review (PMID 23558162) - 34 trials, 3,230 people; a modest 4.4 g/day
    salt cut lowered systolic pressure by 4.18 mm Hg.
  - Strazzullo 2009, BMJ (PMID 19934192) - 177,025 adults, 13 studies; high salt linked to a 23%
    higher stroke risk (pooled RR 1.23).
  - Sonani & Al-Dhahir 2023, StatPearls "Hypernatremia" (PMID 28722989) - sodium dominates
    extracellular fluid, ADH and thirst defend against hypernatremia, hypernatremia is >145 mEq/L.
  - Shrimanker & Bhattarai 2023, StatPearls "Electrolytes" (PMID 31082167) - sodium is the
    osmotically active extracellular cation; the kidneys regulate sodium; hypernatremia >145 mmol/L.
  - Merck Manual Consumer Version, "Hypernatremia", updated July 2025 - dehydration, thirst,
    confusion, muscle twitches and seizures.
  - Yun 2023, Korean J Intern Med (PMID 36578134) - hypernatremia is a disorder of body water and
    sodium homeostasis that can be fatal under improper management.
  - WHO "Sodium reduction" fact sheet, accessed 2026-12-17 - global mean 11 g salt/day versus the
    WHO limit of 5 g/day; raised blood pressure and 1.7 million deaths/year linked to excess sodium.
- [PASS] No gore: the x-ray body is a stylised glass torso with amber kidneys and a red heart; the
  brain is shown as a stylised glowing organ with darker gyri, never as a wound. made_for_kids
  false; sources in the description; not personalised medical advice.

## Visual QA (contact sheet, every 0.5 s)
- [PASS] 0.0-3.0 s live hook: hero behind a kitchen island, the salt shaker tilts and pours a
  visible stream of grains onto the plate of salty snacks; "SALTY MEAL" pill sits on the top-right
  wall clear of the hair, "SALT" label points at the shaker cap. **Defect found and fixed:** the
  first pass put the shaker and plate on a side counter outside the 17-degree portrait frame, so
  the hook showed only a standing hero and the SALT leader ran off the right edge. The island was
  rebuilt in the foreground, the shaker/plate/snacks moved onto it, and the camera re-blocked.
- [PASS] 3.3-5.7 s macro blood vessel: gold sodium ions and cyan water droplets drift through the
  red lumen; "SODIUM" and "WATER FOLLOWS" labels land on their subjects, clear of the captions.
- [PASS] 5.8-8.8 s x-ray kidneys: amber kidneys, renal arteries, ureters and bladder; gold sodium
  moves from the blood through the kidneys and down the ureters; "KIDNEYS", "FILTER THE EXCESS" and
  "URINE" labels land on the anatomy.
- [PASS] 8.9-12.0 s x-ray head: brain switches on a warm thirst signal and cyan water droplets draw
  inward; "THIRST: ON" pill above the head, "BRAIN SIGNAL" label on the brain. **Defect found and
  fixed:** the first pass blew the brain out into a featureless white ball (emissive 1.47 + bloom
  0.55). Emissive was cut to 0.18 + 0.5k, bloom lowered to 0.30, the camera pulled back so the
  glass head outline is visible, and darker gyri grooves were added so the brain keeps its shape.
- [PASS] 12.1-15.8 s x-ray heart and arteries: the heart pounds and the arteries glow red as
  pressure rises; "PRESSURE UP", "HEART" and "ARTERIES" labels are clear of the heart itself.
- [PASS] 15.9-18.4 s live "every day": hero behind the island, shaker and plate in frame, an
  illustrative BP bar climbs into the red and reads HIGH. **Defect found and fixed:** the
  "EVERY DAY" pill originally sat across the hero's hair; moved to the top-right wall.
- [PASS] 18.5-24.0 s DASH-Sodium card: x-ray torso, "-6.7 mmHg", "SYSTOLIC: HIGH VS LOW SODIUM",
  "CONTROL DIET / 412 ADULTS / N ENGL J MED"; card clear of the captions.
- [PASS] 24.1-30.5 s 2013 review card: torso from the other side, "-4.2 mmHg", "34 RANDOMISED
  TRIALS", "4.4 G LESS SALT/DAY / 3,230 PEOPLE / BMJ"; card legible.
- [PASS] 30.7-36.6 s 2009 stroke card: x-ray head, "+23%", "HIGHER STROKE RISK WITH HIGH SALT",
  "POOLED RELATIVE RISK 1.23 / BMJ 2009"; "BRAIN" label lands on the brain.
- [PASS] 36.8-42.6 s hypernatremia: "HYPERNATREMIA" pill, warning badge, ">145 mmol/L BLOOD
  SODIUM" card and the normal range note; water droplets leave the head.
- [PASS] 42.8-48.7 s severe symptoms: wide x-ray body losing water; the symptom panel builds in
  sync with the voice (confusion or muscle twitches -> seizures -> can be fatal). **Defect found
  and fixed:** the first panel was drawn at the same time as all rows; now each row appears on its
  spoken word.
- [PASS] 48.7-53.8 s WHO card: live island with the shaker and plate; "11 g" versus "5 g", yellow
  bar over the WHO limit and green limit bar, "4278 mg SODIUM = 11 g SALT (GLOBAL MEAN, 2021)".
  **Defect found and fixed:** the first framing cut the hero in half and the bottom card covered
  the shaker; the hero is now out of this tabletop shot, the island is centred and the card sits
  in the top safe area.
- [PASS] 53.9-59.7 s end card: hero face to camera, green check and "CHECK THE LABEL" above the
  hair, "HOW MUCH TODAY?" under the chin, captions in the lower safe area.
- [PASS] No black frames, no white splats, no clipped props, no label over a face; captions sit in
  the lower safe area and never cover the anatomy being named.

## Known limits
- The x-ray body is a stylised glass torso with rib rings and simplified organs, not a clinical
  model; it reads as a body scan and stays consistent with the channel kit.
- The one-salty-meal hypernatremia question is framed carefully: the script says a single salty
  meal raises sodium and thirst, and that blood sodium above 145 is called hypernatremia, without
  claiming one meal alone causes it.
- Blood-pressure numbers are group averages from the cited trials, not individual predictions.

RESULT: PASS
