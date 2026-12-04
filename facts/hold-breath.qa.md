# QA - facts/hold-breath (What happens if you hold your breath too long?)

Authoring pass 2026-12-03 (BodyQuest 3D daily run). Cloud queue was dry, so this is the next
filmable episode. Project: `C:\Users\TB KING\faceless-shorts\hold-breath`
(`facts/hold-breath.shots.js` is a copy of its `src/shots.js`).

## Pipeline checks
- [x] voice.py: am_michael x1.0, 45.81 s narration (inside the 15-60 s Shorts bound)
- [x] words.py: Whisper heard 119/119 words; every `Wd()` anchor resolves (CHECK OK, 15 shots)
- [x] mix.py: data/mix.wav 45.81 s, voice yes, music tension, 44 cues, no unknown-cue warnings
- [x] capture.mjs check: boots buildShots without error; 15 shots, 45.81 s
- [x] Sheet review at MAX (review/max3.jpg, 23 frames every 2 s, `QS='&res=2&aa=8&shadow=4096'`):
      all 15 shots read; captions align with the lines; x-ray body clean; no NaN bloom box
- [x] Frame-exact hook check: t=1.00 is a face close-up with "You can pass out" - the stake is
      spoken in the first second ("pass out"), no slow intro
- [x] Ending: direct instruction + warning sign ("Never hold your breath alone in water")

## Defects found in review and fixed
- [x] Water overlay first read as flat blue curtains (hard vertical light shafts). Rebuilt as a
      gradient + soft surface glow + drifting particles + 26 rising bubbles. Re-checked t=3.75.
- [x] S02 head was cropped by the top edge and a kitchen prop (apple) sat on the left edge.
      Raised the look-at and re-framed; head and shoulders now sit inside the safe area.
- [x] S09/S10 closed-eye close-ups showed the eye sphere's iris ring (googly look). Turned the
      head away from camera for the limp beats (S09) and pulled S10 back to a medium shot.
- [x] Pills landed on faces: "CO2: EMPTY" over an eye in S11 and "WATER" on the forehead in S10.
      Moved to chest level (y 1210); removed the redundant "AUTOMATIC" pill from S09, which
      collided with the caption.
- [x] S11 face was cropped at the top; raised the camera/look-at so the whole head is in frame.
- [x] S11 was 5 s of one talking head - added S11b, a 1.6 s vessel insert on the word "carbon"
      (CO2 draining, "CO2: EMPTY") so the mechanism is shown, not just said.
- [x] S14 warning triangle sat on the mouth; moved to the upper right over the hair.
- [x] Removed a stray `cue()` call from inside S11's draw function (it would have pushed a cue
      every frame). Cue list is now static and written once by `capture.mjs cues`.

## Fact discipline (against facts/hold-breath.json + claims.csv)
- [x] "You can pass out with no warning at all" - StatPearls 2026 (PMID 32119507): hypoxic
      blackout is LOC during an apnoeic submersion, often preceded by hyperventilation; MMWR 2015
      (PMID 25996093): healthy swimmers become unconscious underwater.
- [x] "Underwater, that is how people drown" - StatPearls 2026 (survival depends on prompt
      rescue) + MMWR 2015 (16 fatal/nonfatal cases).
- [x] "Carbon dioxide builds in your blood / that gas, not the missing oxygen, makes you
      desperate to breathe" - Guyenet & Bayliss 2015 (PMID 26335642): brainstem chemoreceptors
      detect CO2/pH and drive breathing; chemoreflexes stabilise arterial PCO2.
- [x] "Your diaphragm jerks, and your chest pulls" - Batinic 2016 (PMID 26644078): involuntary
      breathing movements during the struggle phase; diaphragmatic excursions increase toward the
      end of the apnoea.
- [x] "Your heart slows to ration the oxygen you have left" - Lindholm & Lundgren 2009
      (PMID 18974367): diving response bradycardia and oxygen conservation.
- [x] "But the oxygen keeps falling" - Mulder 2023 (PMID 37300699): minimum SpO2 58 +/- 17% on
      deep dives; severe hypoxia (<= 65%) on resurfacing.
- [x] "Your brain shuts you down before it starves" - Lindholm 2007 (PMID 17024640): LOC in
      1.1% of static apnoea and 6.1% of constant-weight competition performances; StatPearls 2026.
- [x] "You go limp. Your mouth opens. You breathe again" - Guyenet & Bayliss 2015 (automatic
      brainstem breathing vs voluntary breath-hold); on land the airway opens and automatic
      breathing resumes. Marked medium confidence in claims.csv.
- [x] "Underwater, that first breath is water" - StatPearls 2026 + MMWR 2015 (the first breath
      after blackout underwater is the drowning event).
- [x] "Hyperventilating makes it worse, because it clears the carbon dioxide" - StatPearls 2026
      (hypoxic blackout definition includes hyperventilation before submersion); Lindholm &
      Lundgren 2009 (hyperventilation as a mechanism behind hypoxia/LOC).
- [x] "New York State counted sixteen of these deaths in twenty-three years" - MMWR 2015:
      16 cases, 1988-2011 (three in NYC). The script says "sixteen ... in twenty-three years",
      matching the paper's 1988-2011 window exactly.
- [x] "Never hold your breath alone in water" - prevention guidance in StatPearls 2026 and the
      MMWR 2015 public-health recommendations. No instruction to attempt any breath-hold.
- [x] No dangerous-behaviour glorification: the episode never demonstrates or encourages
      hyperventilation or underwater breath-holding; it explains why both are lethal.

## Verdict
RESULT: PASS - cloud-ready. Not rendered or uploaded by this local run (authoring only).

## 2026-12-04 - cloud render failed local QA, fixed and re-rendered at MAX
The 2026-12-04 cloud run (Actions 47287205492) produced the MP4 but could not upload (revoked
OAuth). Frame QA of the actual artifact found a hard defect the 2026-12-03 sheet missed:
- S09 (24.6-27.2 s): head turned 34 deg only ~0.5 m from the lens -> eyeball and eyebrow
  detached outside the cheek, hairline cutting the face. Unusable.
- S10 (27.0-29.0 s): same head-away pose plus a red prop (apple) blown up at the left edge.
Fixes in `facts/hold-breath.shots.js` (and the local project):
- S09: head yaw 34 -> 8 deg, camera near-frontal at ~1.0-1.2 m, lids fully closed (-0.05),
  gentle head drop + blackout kept.
- S10: head yaw 46 -> 14 deg, camera pulled back to a clean medium shot, apple out of frame;
  eyes now open at 0.0 so the "first breath is water" beat reads.
Re-QA: `review/fix1..fix6` frame checks + a fresh 23-frame sheet at MAX (`review/max4.jpg`,
QS='&res=2&aa=8&shadow=4096', 1080x1920). Face geometry clean in every frame, hook at 0.8 s,
final warning frame clean. Full re-render 1099 frames (45.79 s), GPU (no SOFTWARE_GL).
RESULT: PASS. Uploaded private + publishAt 2026-12-04T16:00Z = Rs2E2yd4BFs (via Zapier; the
official OAuth token is still revoked).
