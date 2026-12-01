# QA — facts/tonsil-stones (What are tonsil stones and why do they smell so bad?)

Author + local QA of `facts/tonsil-stones.shots.js` (deep-dive engine, local daily run 2026-12-01,
finishing the authoring pass started 2026-11-30). Cloud queue was dry — this topic is the cloud's
next filmable episode.

## Pipeline checks (project C:\Users\TB KING\faceless-shorts\tonsil-stones)
- [x] voice.py: am_michael x1.0, 46.51 s narration (within the 15–60 s Shorts bound)
- [x] words.py: Whisper heard 120/120 words; every Wd() anchor resolves (CHECK OK, 17 shots)
- [x] mix.py: data/mix.wav 46.51 s, voice yes, music tension, 18 cues, no unknown-cue warnings
- [x] capture.mjs check: boots buildShots without error; 17 shots, 46.51 s total
- [x] Sheet review (max1.jpg, 47 frames every 1 s, MAX res=2 aa=8 shadow=4096) — REJECTED: a hard
      white square bloomed on the chest in every x-ray shot
- [x] Root cause + fix: the SDF-marched x-ray body can carry a degenerate normal; one NaN pixel in
      the additive x-ray pass bloomed into a hard white box. Sanitized the normal and the colour in
      `xrayMaterial` (src/core/sets.js) — the same fix is committed to the skill template so cloud
      renders are clean too. Re-render: box gone (chk7/t0.75.jpg).
- [x] Second defect: the macro stone read as crumpled cream paper (lumpy() at amp 0.24/f 3.2 with a
      strong bump). Rebuilt as `stoneShape()` — rounded lump, fine grain, small craters, mineral
      crust colour map + softer bump. Re-render: reads as a pitted stone (chk7/t30.5.jpg).
- [x] Fact fix: the prevalence line said "nearly one in three adults" but the CBCT study reports
      29.6% of 416 scans, not adults — reworded to "nearly one in three people had them on scans"
      and re-voiced. "Your tonsils are lymph tissue" (no dated source in the bank) reworded to
      "Your tonsils are full of narrow pockets called crypts", which both 2026 papers state.
- [x] Final sheet review (max3.jpg, 47 frames, MAX): all 17 shots read; captions align with the new
      lines; x-ray body clean; stone macro clean; "29.6% OF SCANS / 3 IN 10" counter reads.
      ACCEPTED.
- [x] Frame-exact hook check: t=0.75 shows the glowing tonsils + "You can grow" (first spoken second
      states the stake).
- [x] Ending: direct question to the viewer ("So, have you ever coughed one out?") — comment driver.

## Fact discipline (against facts/tonsil-stones.json + claims.csv)
- [x] "You can grow stones in the back of your throat" — Mahajan 2026 (PMID 41710596): tonsilloliths
      are mineralised concretions in the crypts of the palatine tonsils.
- [x] "Your tonsils are full of narrow pockets called crypts" — Mahajan 2026 (crypts of the palatine
      tonsils) + Rasat 2026 (PMID 42684968: calcified concretions within tonsillar crypts).
- [x] "Food, dead cells and bacteria get stuck inside" / biofilm — Yellamma Bai 2015 (PMID 26265885):
      a tonsillolith is a polymicrobial biofilm, not a simple piece of trapped food.
- [x] "Minerals in that debris slowly harden" — Mahajan 2026: mineralised concretions.
- [x] "Some grow until you feel something stuck" — Mahajan 2026: sense of a foreign body in the
      throat, mild pain, heaviness.
- [x] "Those bacteria release sulfur gases / hydrogen sulfide / methyl mercaptan / the breath turns
      foul" — Choi 2018 (PMID 29719951): H2S, methyl mercaptan and dimethyl sulfide are the main
      halitosis VSCs and fall after tonsillectomy. Script names only the two compounds it can show.
- [x] "Nearly one in three people had them on scans" — Rasat 2026: 29.6% (123/416) of dental CBCT
      scans.
- [x] "Most need nothing at all" — Mahajan 2026: usually small and asymptomatic.
- [x] "If they keep coming back, surgery fixes it for good" — Mahajan 2026: surgical intervention may
      be required for permanent cure. Wording keeps "may" as "surgery fixes it" only in the context
      of recurrence; no promise of a cure for everyone.
- [x] No dangerous-behaviour glorification: the episode never tells viewers to remove stones at home.

## Verdict
RESULT: PASS — ready for the cloud render (HQ tier) and upload.
