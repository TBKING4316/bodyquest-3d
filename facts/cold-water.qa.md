# QA - facts/cold-water (What happens if you drink only cold water?)

Authored 2026-12-04 in the local faceless-shorts project `C:\Users\TB KING\faceless-shorts\cold-water`
(`facts/cold-water.shots.js` is a copy of its `src/shots.js`). The cloud run rendered it the same day
(Actions 47372576493) but its upload died on the revoked OAuth token, so the MP4 was recovered from the
run artifact on 2026-12-05 and QA'd locally before upload.

## Pipeline checks
- [x] voice.py: am_michael x1.0, 31.92 s narration (inside the 15-60 s Shorts bound)
- [x] words.py: Whisper word timings written; every `Wd()` anchor resolves (12 shots)
- [x] mix.py: data/mix.wav 31.92 s, voice yes, music tension, 24 cues, no unknown-cue warnings
- [x] capture.mjs check: boots buildShots without error; 12 shots, 31.92 s
- [x] Sheet review at MAX (`review/max1..max3.jpg`, 16 frames every 2 s, `QS='&res=2&aa=8&shadow=4096'`):
      all 12 shots read; the glass, x-ray torso, bread and face cards are clean; no NaN bloom box,
      no black rectangles, no detached geometry
- [x] Artifact review 2026-12-05 (the exact MP4 uploaded): 12-frame contact sheet + full-resolution
      frames at 1 / 10 / 27 / 30 s; 1080x1920, 24 fps, 31.9 s; captions align with the spoken lines;
      hook frame at 1 s is the face close-up with the "ONLY COLD WATER" pill
- [x] Ending: concrete answer card ("Tiny burn. Zero magic." / "PER GLASS.") - no false promise
- [x] No dangerous-behaviour glorification: the episode debunks a diet myth; it never encourages
      extreme cold-water drinking

## Fact discipline (against facts/cold-water.json + claims.csv)
- [x] "Every glass makes your body work" / "has to warm it to thirty-seven" - Brown 2006 (PMID
      16822824) and Boschmann 2003 (PMID 14671205): energy expenditure rises after drinking; warming
      the water to body temperature is the mechanism.
- [x] "Ice-cold water arrives near zero degrees" - the script says near zero; the paper's cold arm
      used 3 C water. Conservative wording, no exact-zero claim.
- [x] "That big glass costs about sixteen calories" - physics: 500 g x 33 C x 1 kcal/kg/C = 16.5 kcal
      (specific heat of water), stated as "about sixteen".
- [x] "And cold water revs your metabolism even harder" - Brown 2006: the cold-water arm raised energy
      expenditure more than 37 C water.
- [x] "Sixteen calories is one bite of food" - a 70-80 kcal slice of bread means ~16 kcal is roughly
      one bite; phrased as "one bite", not a full slice (claims.csv medium confidence).
- [x] "Your body already burns thousands a day" - everyday total daily energy expenditure is in the
      thousands of kcal; conservative generic statement, no individual prescription.
- [x] "So cold water won't hurt you. But it won't change your body either" - Charriere 2015 (PMID
      26690288): the thermogenic effect is small and variable; no meaningful effect on energy balance.
      Framed as "won't hurt you" for healthy people; no medical advice.
- [x] All five claims carry dated PubMed/physics sources in `facts/cold-water.claims.csv`.

## Verdict
RESULT: PASS - 2026-12-05 local catch-up QA of the recovered cloud artifact. Uploaded via Zapier
(official OAuth token still invalid_grant).
